import { readFileSync, writeFileSync } from "node:fs";
import { ROADS } from "./domain.js";


export type CmdAdd = { type: "addVehicle"; vehicleId: string; startRoad: string; endRoad: string };
export type CmdStep = { type: "step" };
export type Command = CmdAdd | CmdStep;

export function readAndParseInput(path: string): Command[] {
    const j = JSON.parse(readFileSync(path, "utf8")) as { commands?: unknown };
    if (!Array.isArray(j.commands)) throw new Error("'commands' field must be an array");
    return j.commands.map((x, idx): Command => {
        if (!x || typeof x !== "object") throw new Error("Command must be an object");
        const o = x as Record<string, unknown>;
        const t = o.type;
        if (t === "step") return {type: "step"};
        if (t === "addVehicle") {
            const vehicleId = String(o.vehicleId ?? "").trim();
            const startRoad = String(o.startRoad ?? "").trim();
            const endRoad = String(o.endRoad ?? "").trim();

            if (!vehicleId) throw new Error(`commands[${idx}].vehicleId must be a non-empty string`);
            if (!ROADS.includes(startRoad as any)) throw new Error(`commands[${idx}].startRoad must be one of: ${ROADS.join(", ")}`);
            if (!ROADS.includes(endRoad as any)) throw new Error(`commands[${idx}].endRoad must be one of: ${ROADS.join(", ")}`);
            if (startRoad === endRoad) throw new Error(`commands[${idx}]: startRoad cannot equal endRoad`);

            return {
                type: "addVehicle",
                vehicleId,
                startRoad,
                endRoad,
            };
        }
        throw new Error(`Unknown command type: ${String(t)}`);
    });
}

export function writeOutput(path: string, value: unknown): void {
    writeFileSync(path, JSON.stringify(value, null, 2) + "\n", "utf8");
}
