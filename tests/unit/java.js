/* Compiles the Java that a page shows and runs it, because that code is what people copy and learn from. */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// without a JDK the tests that need one are skipped, but never on GitHub, where nobody would notice
export const skip = !process.env.CI && spawnSync('javac', ['-version']).status !== 0 && 'needs a JDK';

const MAIN = `import java.io.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        for (String line; (line = in.readLine()) != null; ) {
            String[] part = line.split(" ", 2);
            System.out.println(Class.forName(part[0] + ".Case").getMethod("run", String.class).invoke(null, part[1]));
        }
    }
}`;

/* For the glue of questions about linked lists. A Case can use
     ListNode.make(text, back)   an array of linked nodes from "1,2,3". The last one points back to the node at that place, or to null if it is -1
     ListNode.text(head)         the values from head on, and the place in that list its last node points back to: {"list":[1,2,3],"back":-1} */
export const LIST_NODE = `
    class ListNode {
        int val;
        ListNode next;
        ListNode(int val) { this.val = val; }
        ListNode(int val, ListNode next) { this.val = val; this.next = next; }

        static ListNode[] make(String text, int back) {
            ListNode[] nodes = text.isEmpty() ? new ListNode[0] : java.util.Arrays.stream(text.split(",")).map(val -> new ListNode(Integer.parseInt(val))).toArray(ListNode[]::new);
            for (int i = 1; i < nodes.length; i++) nodes[i - 1].next = nodes[i];
            if (back >= 0) nodes[nodes.length - 1].next = nodes[back];
            return nodes;
        }
        static String text(ListNode head) {
            java.util.List<ListNode> seen = new java.util.ArrayList<>();
            ListNode node = head;
            for (; node != null && !seen.contains(node); node = node.next) seen.add(node);
            return "{\\"list\\":" + seen.stream().map(each -> each.val).toList() + ",\\"back\\":" + seen.indexOf(node) + "}";
        }
    }`;

/* For the glue of classes: Calls.run(object, "push 1,top,put 1 5") makes these calls and returns the list of what each of them returned, null
   being nothing. What a call gets is a text or whole numbers. It ends at a call that throws something, with "error". */
export const CALLS = `
    class Calls {
        static String run(Object it, String list) throws Exception {
            java.util.List<Object> got = new java.util.ArrayList<>();
            for (String call : list.split(",")) {
                String[] part = call.split(" ");
                try {
                    boolean text = part.length == 2 && !part[1].matches("-?\\\\d+");
                    Class<?>[] types = new Class<?>[part.length - 1];
                    Object[] args = new Object[types.length];
                    for (int i = 0; i < args.length; i++) { types[i] = text ? String.class : int.class; if (text) args[i] = part[i + 1]; else args[i] = Integer.parseInt(part[i + 1]); }
                    Object value = it.getClass().getMethod(part[0], types).invoke(it, args);
                    got.add(value instanceof String ? "\\"" + value + "\\"" : value);
                } catch (java.lang.reflect.InvocationTargetException error) {
                    got.add("\\"error\\"");
                    break;
                }
            }
            return got.toString();
        }
    }`;
/* A class Random for the glue, which comes before the one of java.util because it is in the same package. It gives the numbers that
   rng(seed) in player.js gives, so the scene and the Java pick the same ones. */
export const randomJava = seed => `
    class Random {
        private int seed = ${seed};
        int nextInt(int n) {
            seed += 0x6D2B79F5;
            int t = (seed ^ seed >>> 15) * (1 | seed);
            t = t + (t ^ t >>> 7) * (61 | t) ^ t;
            return (int) (((t ^ t >>> 14) & 0xFFFFFFFFL) / 4294967296.0 * n);
        }
    }`;
export const callList = list => list.map(call => call.join(' ')).join();                    // [['push', 1], ['top']] as Calls.run reads it

/* programs   { name: code }, each a class Solution or a class with a name of its own, as the page shows it
   glue       the Java of a class Case, whose run(String) gives one input to that class and returns the answer as JSON
   cases      [[name, input]]
   Every program gets a package of its own, so all of them compile and run in one go. Its name ends in _, so it is never a word of the language. */
export function runJava(programs, glue, cases) {
  const dir = mkdtempSync(join(tmpdir(), 'kiwiledge-java-'));
  try {
    const files = Object.entries(programs).flatMap(([name, code]) => {
      const pack = `${name}_`;
      mkdirSync(join(dir, pack));
      return Object.entries({ Solution: code, Case: glue }).map(([type, text]) => {
        writeFileSync(join(dir, pack, `${type}.java`), `package ${pack};\n${text}`);
        return join(pack, `${type}.java`);
      });
    });
    writeFileSync(join(dir, 'Main.java'), MAIN);
    execFileSync('javac', ['-d', '.', 'Main.java', ...files], { cwd: dir, stdio: 'pipe' });
    const input = cases.map(([name, text]) => `${name}_ ${text}\n`).join('');
    return execFileSync('java', ['Main'], { cwd: dir, input, encoding: 'utf8', timeout: 60_000, maxBuffer: 1e8 }).trimEnd().split('\n').map(line => JSON.parse(line));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
