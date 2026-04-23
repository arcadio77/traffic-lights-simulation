export const ROADS = ['south', 'north', 'west', 'east'] as const;
export type Road = typeof ROADS[number];

export const MOVEMENTS = ['LEFT', 'STRAIGHT', 'RIGHT'] as const;
export type Movement = typeof MOVEMENTS[number];

export const TRAFFIC_LIGHTS_STATES = ['GREEN', 'YELLOW', 'RED'] as const;
export type TrafficLightsState = typeof TRAFFIC_LIGHTS_STATES[number];
export type Phase = Record<Road, Record<Movement, TrafficLightsState>>;

export const GREEN_PHASES = [
    'GREEN_NS_STRAIGHT_PLUS_RIGHT',
    'GREEN_WE_STRAIGHT_PLUS_RIGHT',
    'GREEN_NS_LEFT_PLUS_WE_RIGHT',
    'GREEN_WE_LEFT_PLUS_NS_RIGHT',
] as const;
export type GreenPhase = typeof GREEN_PHASES[number];

type Rule = Record<GreenPhase, Partial<Record<Road, Movement[]>>>;
const RULES: Rule = {
    GREEN_NS_STRAIGHT_PLUS_RIGHT: { north: ["STRAIGHT", "RIGHT"], south: ["STRAIGHT", "RIGHT"] },
    GREEN_WE_STRAIGHT_PLUS_RIGHT: { east: ["STRAIGHT", "RIGHT"], west: ["STRAIGHT", "RIGHT"] },
    GREEN_NS_LEFT_PLUS_WE_RIGHT: {
        north: ["LEFT"],
        south: ["LEFT"],
        east: ["RIGHT"],
        west: ["RIGHT"],
    },
    GREEN_WE_LEFT_PLUS_NS_RIGHT: {
        east: ["LEFT"],
        west: ["LEFT"],
        south: ["RIGHT"],
        north: ["RIGHT"],
    },
}

export type Vehicle = {id: string, startRoad: Road, movement: Movement, arrivalStep: number};

const RoadToCW: Record<Road, number> = { north: 0, east: 1, south: 2, west: 3 };

export type QueuesByRoadAndLane = Record<Road, Record<Movement, Vehicle[]>>;

export interface Algorithm {
    choose(queues: QueuesByRoadAndLane, stepIdx: number): GreenPhase;
}

export const parseRoadsToMovement = (start: Road, end: Road): Movement => {
    if (start === end) throw new Error('startRoad cannot equal endRoad');
    const diff = (RoadToCW[end] - RoadToCW[start] + 4) % 4;
    if (diff == 1) return 'LEFT';
    if (diff == 2) return 'STRAIGHT';
    if (diff == 3) return 'RIGHT';
    throw new Error(`invalid movement diff: ${diff}`);
}

export const getAllowedMovements = (phase: GreenPhase, road: Road): Movement[] => {
    return RULES[phase][road] ?? [];
}

export const getPhases = (road: Road, movement: Movement): GreenPhase[] => {
    return (Object.entries(RULES) as [GreenPhase, any][])
        .filter(([_, rule]) => rule[road]?.includes(movement))
        .map(([phase]) => phase);
}

const isGreenIn = (phase: GreenPhase, road: Road, movement: Movement): boolean => {
    return (RULES[phase]?.[road] ?? []).includes(movement);
};

export const applyPhaseState = (
    currentGreenPhase: GreenPhase | null,
    nextGreenPhase: GreenPhase,
    state: TrafficLightsState
): Phase => {
    const result: Phase = {} as Phase;

    for (const road of ROADS) {
        result[road] = {} as Record<Movement, TrafficLightsState>;

        for (const movement of MOVEMENTS) {
            let cellState: TrafficLightsState = "RED";

            if (state === "GREEN") {
                cellState = isGreenIn(nextGreenPhase, road, movement)
                    ? "GREEN"
                    : "RED";
            } else if (!currentGreenPhase) {
                cellState = "RED";
            } else {
                const wasGreen = isGreenIn(currentGreenPhase, road, movement);
                const willBeGreen = isGreenIn(nextGreenPhase, road, movement);

                if (!wasGreen) {
                    cellState = "RED";
                } else if (willBeGreen) {
                    cellState = "GREEN";
                } else {
                    cellState = state === "YELLOW" ? "YELLOW" : "RED";
                }
            }

            result[road][movement] = cellState;
        }
    }

    return result;
};