import { getPhases, type GreenPhase, type QueuesByRoadAndLane, type Algorithm, GREEN_PHASES } from "./domain.js";


export class PressureAlgorithm implements Algorithm {
    private initialPressure = 10;
    private exponent = 2;

    choose(queues: QueuesByRoadAndLane, stepIdx: number): GreenPhase {
        const pressureOnPhases: Record<GreenPhase, number> = Object.fromEntries(GREEN_PHASES.map((p) => [p, 0])) as Record<GreenPhase, number>;

        const allVehicles = Object.values(queues).map((lane) => Object.values(lane)).flat(2);

        allVehicles.forEach((v) => {
            const vehiclePressure = this.initialPressure + Math.pow((stepIdx - v.arrivalStep), this.exponent);
            getPhases(v.startRoad, v.movement).forEach(p => pressureOnPhases[p] += vehiclePressure);
        });

        return (Object.keys(pressureOnPhases) as GreenPhase[]).reduce((a, b) =>
            pressureOnPhases[a] >= pressureOnPhases[b] ? a : b
        );
    }
}
