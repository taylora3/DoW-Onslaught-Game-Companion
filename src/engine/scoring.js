(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.OnslaughtScoring = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    function scoreOf(g, heroes, tiers) {
        const active = g.objectives.filter(o => o.state === "active").length;
        const idle = g.objectives.filter(o => o.state === "idle").length;
        let woundPts = 0;
        let notInjured = 0;

        g.heroes.forEach(id => {
            const h = heroes.find(x => x.id === id);
            const st = g.heroState[id];
            if (!h || !st) {
                return;
            }
            if (!st.injured) {
                woundPts += h.wounds - st.damage;
                notInjured += 1;
            }
        });

        const total = active * 12 + idle * 6 + woundPts + notInjured * 3;
        const tierMatch = tiers.find(t => total >= t.min);
        return {
            active,
            idle,
            woundPts,
            notInjured,
            total,
            tier: tierMatch ? tierMatch.name : "",
        };
    }

    return { scoreOf };
});
