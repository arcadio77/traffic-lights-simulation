import type { Command } from "./io.js";
import {
    MOVEMENTS,
    ROADS,
    type QueuesByRoadAndLane,
    type Road,
    type GreenPhase,
    type Vehicle,
    type Algorithm,
    type Phase,
    applyPhaseState,
    getAllowedMovements,
    parseRoadsToMovement,
} from "./domain.js";
import { PressureAlgorithm } from "./algorithm.js";

export type SimulatorResult = { stepStatuses: { leftVehicles: string[] }[] };

export class Simulator {
    private stepIdx = 0;
    private algo: Algorithm = new PressureAlgorithm();
    private currentPhase: Phase | null = null;
    private currentGreenPhase: GreenPhase | null = null;

    private q: QueuesByRoadAndLane = Object.fromEntries(
        ROADS.map((r) =>
            [
                r,
                Object.fromEntries(MOVEMENTS.map((m) => [m, [] as Vehicle[]]))
            ]
        )
    ) as QueuesByRoadAndLane;

    run(commands: Command[]): SimulatorResult {
        const stepStatuses: { leftVehicles: string[] }[] = [];

        commands.forEach((c) => {
            if (c.type === 'addVehicle') {
                const start = c.startRoad as Road;
                const movement = parseRoadsToMovement(start, c.endRoad as Road);
                this.q[start][movement].push({ id: c.vehicleId, startRoad: start, movement, arrivalStep: this.stepIdx });
            } else if (c.type === 'step') {
                stepStatuses.push({ leftVehicles: this.stepOnce() })
            }
        });
        return { stepStatuses };
    }

    stepOnce(): string[] {
        const nextGreenPhase = this.algo.choose(this.q, this.stepIdx);

        console.log("Step:", this.stepIdx);

        if (this.currentGreenPhase !== null && this.currentGreenPhase !== nextGreenPhase) {
            this.currentPhase = applyPhaseState(this.currentGreenPhase, nextGreenPhase, "YELLOW");
            console.log(this.currentPhase);
            this.currentPhase = applyPhaseState(this.currentGreenPhase, nextGreenPhase, "RED");
            console.log(this.currentPhase);
        }
        this.currentPhase = applyPhaseState(this.currentGreenPhase, nextGreenPhase, "GREEN");
        console.log(this.currentPhase);
        this.currentGreenPhase = nextGreenPhase;

        const left: string[] = [];

        ROADS.forEach((r) => {
            const allowedMovements = getAllowedMovements(nextGreenPhase, r);
            allowedMovements.forEach((m) => {
                this.q[r][m].length > 0 && left.push(this.q[r][m].shift()!.id);
            })
        })
        this.stepIdx++;
        return left;
    }
}
