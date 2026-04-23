import { readAndParseInput, writeOutput } from "./io.js";
import { Simulator } from "./simulator.js";


const [, , inPath, outPath] = process.argv;

if (!inPath || !outPath) {
    process.exit(1);
}

const input = readAndParseInput(inPath);
const out = new Simulator().run(input);
writeOutput(outPath, out);
