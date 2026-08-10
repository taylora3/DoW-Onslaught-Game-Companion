(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.OnslaughtObjectives = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    const ORDER = ["inactive", "idle", "active"];

    function nextObjectiveState(current, phase, dir) {
        if (phase === "assault") {
            return dir > 0 ? "active" : "inactive";
        }
        const i = ORDER.indexOf(current);
        const safeIndex = i < 0 ? 0 : i;
        const nextIndex = Math.max(0, Math.min(2, safeIndex + dir));
        return ORDER[nextIndex];
    }

    function applyObjectiveStep(objectives, objectiveNumber, phase, dir) {
        return objectives.map(o => {
            if (o.n !== objectiveNumber) {
                return o;
            }
            return { ...o, state: nextObjectiveState(o.state, phase, dir) };
        });
    }

    function activateInactiveObjectives(objectives) {
        return objectives.map(o => ({ ...o, state: o.state === "inactive" ? "active" : o.state }));
    }

    return {
        nextObjectiveState,
        applyObjectiveStep,
        activateInactiveObjectives,
    };
});
