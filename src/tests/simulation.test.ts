import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {Simulator} from "../simulator.js";
import {readAndParseInput} from "../io.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function fixturesDir(): string {
  return path.resolve(__dirname, "../../tests/sim");
}

function listFixtureBases(): string[] {
  const dir = fixturesDir();
  console.log(dir);
    return readFileSync(path.join(dir, "_cases.txt"), "utf8")
      .split("\n")
      .map((s) => s.trim())
        .filter((s) => s.length > 0)
}

test("Simulation: input/output fixtures", () => {
  const dir = fixturesDir();
  const cases = listFixtureBases();
  assert.ok(cases.length > 0, "No fixture cases found");

  for (const base of cases) {
    const inPath = path.join(dir, `${base}.input.json`);
    const expectedOutPath = path.join(dir, `${base}.output.json`);

    const commands = readAndParseInput(inPath);
    const actual = new Simulator().run(commands);

    const expected = JSON.parse(readFileSync(expectedOutPath, "utf8"));
    assert.deepEqual(actual, expected, `Mismatch for fixture case: ${base}`);
  }
});

