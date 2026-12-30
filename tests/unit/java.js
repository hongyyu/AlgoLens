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

/* For the glue of questions about binary trees: TreeNode.make("3,9,20,null,null,15,7") makes the tree that LeetCode writes like this, and
   TreeNode.text(root) writes it again: [3,9,20,null,null,15,7] */
export const TREE_NODE = `
    class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode() {}
        TreeNode(int val) { this.val = val; }
        TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }

        static TreeNode make(String text) {
            java.util.List<TreeNode> nodes = new java.util.ArrayList<>();
            String[] part = text.isEmpty() ? new String[0] : text.split(",");
            for (int i = 0; i < part.length; i++) {
                TreeNode node = part[i].equals("null") ? null : new TreeNode(Integer.parseInt(part[i]));
                if (i > 0) { TreeNode up = nodes.get((i - 1) / 2); if (i % 2 == 1) up.left = node; else up.right = node; }
                if (node != null) nodes.add(node);
            }
            return nodes.isEmpty() ? null : nodes.get(0);
        }
        static String text(TreeNode root) {
            java.util.List<String> out = new java.util.ArrayList<>();
            java.util.List<TreeNode> queue = new java.util.ArrayList<>();
            queue.add(root);
            for (int i = 0; i < queue.size(); i++) {
                TreeNode node = queue.get(i);
                out.add(node == null ? "null" : String.valueOf(node.val));
                if (node != null) { queue.add(node.left); queue.add(node.right); }
            }
            while (!out.isEmpty() && out.get(out.size() - 1).equals("null")) out.remove(out.size() - 1);
            return out.toString().replace(" ", "");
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

/* For questions with a grid that comes as the text 110 010, with a space between its rows. */
export const GRID = `
    class Grid {
        static char[][] marks(String text) {
            String[] rows = text.split(" ");
            char[][] grid = new char[rows.length][];
            for (int r = 0; r < rows.length; r++) grid[r] = rows[r].toCharArray();
            return grid;
        }
        static int[][] numbers(String text) {
            char[][] marks = marks(text);
            int[][] grid = new int[marks.length][marks[0].length];
            for (int r = 0; r < grid.length; r++) for (int c = 0; c < grid[0].length; c++) grid[r][c] = marks[r][c] - '0';
            return grid;
        }
        static String text(int[][] grid) {
            StringBuilder text = new StringBuilder();
            for (int[] row : grid) { if (text.length() > 0) text.append(' '); for (int cell : row) text.append(cell); }
            return text.toString();
        }
        static String text(char[][] grid) {
            StringBuilder text = new StringBuilder();
            for (char[] row : grid) { if (text.length() > 0) text.append(' '); text.append(row); }
            return text.toString();
        }
    }`;

/* For questions with a graph of LeetCode's Node. make() reads the neighbours of node 1, of node 2 and so on from the text 2,4;1,3;2,4;1,3 and gives
   all nodes. seen() writes the graph that hangs together with a node as [value, whether it is one of the old nodes, the places of its neighbours in
   this list] for every node. */
export const GRAPH_NODE = `
    class Node {
        public int val;
        public java.util.List<Node> neighbors = new java.util.ArrayList<>();
        public Node() {}
        public Node(int val) { this.val = val; }
        public Node(int val, java.util.ArrayList<Node> neighbors) { this.val = val; this.neighbors = neighbors; }

        static java.util.List<Node> make(String text) {
            String[] rows = text.split(";", -1);
            java.util.List<Node> nodes = new java.util.ArrayList<>();
            for (int i = 0; i < rows.length; i++) nodes.add(new Node(i + 1));
            for (int i = 0; i < rows.length; i++) if (!rows[i].isEmpty()) for (String next : rows[i].split(",")) nodes.get(i).neighbors.add(nodes.get(Integer.parseInt(next) - 1));
            return nodes;
        }
        static String seen(Node first, java.util.List<Node> olds) {
            java.util.List<Node> nodes = new java.util.ArrayList<>(java.util.List.of(first));
            for (int i = 0; i < nodes.size(); i++) for (Node next : nodes.get(i).neighbors) if (!nodes.contains(next)) nodes.add(next);
            StringBuilder out = new StringBuilder("[");
            for (Node node : nodes) {
                if (out.length() > 1) out.append(',');
                out.append("[" + node.val + "," + (olds.contains(node) ? 1 : 0) + ",[");
                for (int i = 0; i < node.neighbors.size(); i++) out.append((i > 0 ? "," : "") + nodes.indexOf(node.neighbors.get(i)));
                out.append("]]");
            }
            return out.append("]").toString();
        }
    }`;

// for questions with a number of nodes and pairs of them: reads 4/1,0;2,1 as 4 and { {1, 0}, {2, 1} }
export const PAIRS = `
    class Pairs {
        static int n(String line) { return Integer.parseInt(line.substring(0, line.indexOf('/'))); }
        static int[][] of(String line) {
            String text = line.substring(line.indexOf('/') + 1);
            if (text.isEmpty()) return new int[0][];
            return java.util.Arrays.stream(text.split(";")).map(pair -> java.util.Arrays.stream(pair.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new);
        }
    }`;
export const pairsLine = ({ n, links }) => `${n}/${links.map(String).join(';')}`;
