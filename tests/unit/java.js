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

/* programs   { name: code }, each a class Solution as the page shows it
   glue       the Java of a class Case, whose run(String) gives one input to Solution and returns the answer as JSON
   cases      [[name, input]]
   Every program gets a package of its own, so all of them compile and run in one go. */
export function runJava(programs, glue, cases) {
  const dir = mkdtempSync(join(tmpdir(), 'kiwiledge-java-'));
  try {
    const files = Object.entries(programs).flatMap(([name, code]) => {
      mkdirSync(join(dir, name));
      return Object.entries({ Solution: code, Case: glue }).map(([type, text]) => {
        writeFileSync(join(dir, name, `${type}.java`), `package ${name};\n${text}`);
        return join(name, `${type}.java`);
      });
    });
    writeFileSync(join(dir, 'Main.java'), MAIN);
    execFileSync('javac', ['-d', '.', 'Main.java', ...files], { cwd: dir, stdio: 'pipe' });
    const input = cases.map(([name, text]) => `${name} ${text}\n`).join('');
    return execFileSync('java', ['Main'], { cwd: dir, input, encoding: 'utf8', timeout: 60_000, maxBuffer: 1e8 }).trimEnd().split('\n').map(line => JSON.parse(line));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
