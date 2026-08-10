(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.OnslaughtEndConditions = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    function resolveEndConditions(g, extra, deps) {
        const entries = extra || [];
        if (g.over) {
            return entries;
        }

        const scoreOf = deps && deps.scoreOf;
        const readHordeBest = deps && deps.readHordeBest ? deps.readHordeBest : defaultReadHordeBest;
        const writeHordeBest = deps && deps.writeHordeBest ? deps.writeHordeBest : defaultWriteHordeBest;

        if (g.heroes.every(id => g.heroState[id] && g.heroState[id].injured)) {
            if (g.mode === "horde") {
                const best = Math.max(Number(readHordeBest() || 0), g.turn);
                writeHordeBest(best);
                g.over = {
                    result: "horde",
                    reason: `Squad overrun — ${g.turn} turns survived.`,
                    turns: g.turn,
                    best,
                };
                return [...entries, `HORDE ENDED — ${g.turn} turns survived.`];
            }

            g.over = { result: "loss", reason: "Every Hero is Injured. Bastion Theta is lost." };
            return [...entries, "DEFEAT — all Heroes Injured."];
        }

        if (g.mode !== "horde" && g.phase === "defence" && g.objectives.every(o => o.state === "inactive")) {
            g.over = { result: "loss", reason: "Every objective has been destroyed." };
            return [...entries, "DEFEAT — all objectives inactive."];
        }

        if (g.mode !== "horde" && g.phase === "defence" && g.bossDestroyed) {
            const s = scoreOf ? scoreOf(g) : null;
            g.over = { result: "win", reason: "The Boss is destroyed and the Blood Ravens hold.", score: s };
            return [...entries, `VICTORY — ${s ? s.total : 0} points, ${s ? s.tier : ""}.`];
        }

        return entries;
    }

    function defaultReadHordeBest() {
        if (typeof localStorage === "undefined") {
            return 0;
        }
        return localStorage.getItem("onslaught-horde-best") || 0;
    }

    function defaultWriteHordeBest(best) {
        if (typeof localStorage === "undefined") {
            return;
        }
        try {
            localStorage.setItem("onslaught-horde-best", String(best));
        }
        catch (e) {
            // Ignore storage write errors to preserve gameplay flow.
        }
    }

    return { resolveEndConditions };
});
