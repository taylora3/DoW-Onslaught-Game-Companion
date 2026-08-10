(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.OnslaughtDefenceTransition = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    function applyDefenceTransition(g, deps) {
        const cfg = deps.difficulty[g.diff];
        const mods = [
            ...deps.shuffle(deps.twists).slice(0, cfg.twists).map(t => ({ k: "twist", ...t })),
            ...Array.from({ length: cfg.surges }, () => ({ k: "surge", ...deps.surge })),
        ];

        g.majorDeck = deps.shuffle([...g.majorDeck, ...g.majorUsed, ...mods]);
        g.majorUsed = [];
        g.minorDeck = deps.shuffle([...g.minorDeck, ...g.minorUsed]);
        g.minorUsed = [];

        g.phase = "defence";
        g.turn = 1;
        g.step = 0;
        g.activated = [];
        g.spent = {};
        g.chosen = Object.fromEntries(g.heroes.map(id => [id, "martial"]));
        g.lastWave = null;
        g.setupWave = null;
        g.occupied = [];

        const active = g.objectives.filter(o => o.state === "active").length;
        const keeper = g.heroes.includes("barachius");
        const reveal = active + 1 + (keeper ? 1 : 0);
        const keep = keeper ? 2 : 1;

        g.relicOffer = deps.shuffle(deps.relics)
            .slice(0, Math.min(reveal, deps.relics.length))
            .map(r => r.id);
        g.relicSelected = [];
        g.relicKeep = Math.min(keep, g.relicOffer.length);
        g.relicPending = g.relicKeep > 0;

        g.objectives = deps.activateInactiveObjectives(g.objectives);
        applyHeroRegain(g.heroState, g.heroes, deps.heroes, cfg.regain);

        return { active, keeper, reveal, keep, cfg };
    }

    function applyHeroRegain(heroState, heroIds, heroDefinitions, regain) {
        for (const id of heroIds) {
            const hero = heroDefinitions.find(x => x.id === id);
            const st = heroState[id];
            if (!hero || !st) {
                continue;
            }

            if (regain === "All") {
                st.damage = 0;
                st.injured = false;
                continue;
            }

            const n = parseInt(regain, 10);
            st.damage = Math.max(0, st.damage - n);
            if (st.injured && st.damage < hero.wounds) {
                st.injured = false;
            }
        }

        return heroState;
    }

    return {
        applyDefenceTransition,
        applyHeroRegain,
    };
});
