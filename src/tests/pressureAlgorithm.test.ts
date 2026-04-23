import test from "node:test";
import assert from "node:assert/strict";
import { PressureAlgorithm } from "../algorithm.js";
import { MOVEMENTS, ROADS, type QueuesByRoadAndLane, type Vehicle } from "../domain.js";

function emptyQueues(): QueuesByRoadAndLane {
  return Object.fromEntries(
    ROADS.map((r) => [
      r,
      Object.fromEntries(MOVEMENTS.map((m) => [m, [] as Vehicle[]])),
    ])
  ) as QueuesByRoadAndLane;
}

test("PressureAlgorithm: empty queues chooses first phase", () => {
  const algo = new PressureAlgorithm();
  const q = emptyQueues();
  const phase = algo.choose(q, 0);
  assert.equal(phase, "GREEN_NS_STRAIGHT_PLUS_RIGHT");
});

test("PressureAlgorithm: single north-straight vehicle selects NS straight phase", () => {
  const algo = new PressureAlgorithm();
  const q = emptyQueues();
  q.north.STRAIGHT.push({
    id: "v1",
    startRoad: "north",
    movement: "STRAIGHT",
    arrivalStep: 0,
  });
  const phase = algo.choose(q, 0);
  assert.equal(phase, "GREEN_NS_STRAIGHT_PLUS_RIGHT");
});

test("PressureAlgorithm: single north-left vehicle selects NS-left+WE-right phase", () => {
  const algo = new PressureAlgorithm();
  const q = emptyQueues();
  q.north.LEFT.push({
    id: "v1",
    startRoad: "north",
    movement: "LEFT",
    arrivalStep: 0,
  });
  const phase = algo.choose(q, 0);
  assert.equal(phase, "GREEN_NS_LEFT_PLUS_WE_RIGHT");
});

test("PressureAlgorithm: waiting time can outweigh another phase", () => {
  const algo = new PressureAlgorithm();
  const q = emptyQueues();

  q.south.STRAIGHT.push({
    id: "fresh",
    startRoad: "south",
    movement: "STRAIGHT",
    arrivalStep: 10,
  });

  q.east.STRAIGHT.push({
    id: "old",
    startRoad: "east",
    movement: "STRAIGHT",
    arrivalStep: 0,
  });

  const phase = algo.choose(q, 10);
  assert.equal(phase, "GREEN_WE_STRAIGHT_PLUS_RIGHT");
});

test("PressureAlgorithm: if all vehicles arrived same step, choose phase with most vehicles", () => {
  const algo = new PressureAlgorithm();
  const q = emptyQueues();

  q.north.LEFT.push(
    { id: "n1", startRoad: "north", movement: "LEFT", arrivalStep: 5 },
    { id: "n2", startRoad: "north", movement: "LEFT", arrivalStep: 5 },
    { id: "n3", startRoad: "north", movement: "LEFT", arrivalStep: 5 }
  );

  q.east.STRAIGHT.push(
    { id: "e1", startRoad: "east", movement: "STRAIGHT", arrivalStep: 5 },
    { id: "e2", startRoad: "east", movement: "STRAIGHT", arrivalStep: 5 }
  );

  const phase = algo.choose(q, 5);
  assert.equal(phase, "GREEN_NS_LEFT_PLUS_WE_RIGHT");
});

