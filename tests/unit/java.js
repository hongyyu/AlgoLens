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
