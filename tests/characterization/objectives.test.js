import test from "node:test";
import assert from "node:assert/strict";
import "../../src/engine/objectives.js";

const { nextObjectiveState, applyObjectiveStep, activateInactiveObjectives } = globalThis.OnslaughtObjectives;

test("assault objective transitions only inactive <-> active", () => {
    assert.equal(nextObjectiveState("inactive", "assault", +1), "active");
    assert.equal(nextObjectiveState("idle", "assault", +1), "active");
    assert.equal(nextObjectiveState("active", "assault", -1), "inactive");
    assert.equal(nextObjectiveState("idle", "assault", -1), "inactive");
});

test("defence objective transitions step and clamp through idle", () => {
    assert.equal(nextObjectiveState("inactive", "defence", +1), "idle");
    assert.equal(nextObjectiveState("idle", "defence", +1), "active");
    assert.equal(nextObjectiveState("active", "defence", +1), "active");
    assert.equal(nextObjectiveState("active", "defence", -1), "idle");
    assert.equal(nextObjectiveState("idle", "defence", -1), "inactive");
    assert.equal(nextObjectiveState("inactive", "defence", -1), "inactive");
});

test("applyObjectiveStep updates only targeted objective", () => {
    const objectives = [
        { n: 1, state: "inactive" },
        { n: 2, state: "idle" },
        { n: 3, state: "active" },
    ];
    const next = applyObjectiveStep(objectives, 2, "defence", +1);

    assert.equal(next[0].state, "inactive");
    assert.equal(next[1].state, "active");
    assert.equal(next[2].state, "active");
});

test("activateInactiveObjectives flips only inactive objective states", () => {
    const objectives = [
        { n: 1, state: "inactive" },
        { n: 2, state: "idle" },
        { n: 3, state: "active" },
    ];

    const next = activateInactiveObjectives(objectives);

    assert.equal(next[0].state, "active");
    assert.equal(next[1].state, "idle");
    assert.equal(next[2].state, "active");
});
