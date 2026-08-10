(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.OnslaughtSpawnWave = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    function resolveHordeSpawnWave(g, deps) {
        const groups = [];
        const notes = [];

        if (!g.majorDeck.length) {
            g.majorDeck = deps.shuffle(g.majorUsed);
            g.majorUsed = [];
        }
        const major = g.majorDeck.pop();
        g.majorUsed.push(major);
        groups.push(deps.spawnList(g, major.list, "Major wave"));

        if (!g.minorDeck.length) {
            g.minorDeck = deps.shuffle(g.minorUsed);
            g.minorUsed = [];
        }
        const minor = g.minorDeck.pop();
        g.minorUsed.push(minor);
        groups.push(deps.spawnList(g, minor.list, "Minor wave"));

        if ((g.escalations || []).includes(12)) {
            if (!g.minorDeck.length) {
                g.minorDeck = deps.shuffle(g.minorUsed);
                g.minorUsed = [];
            }
            const minor2 = g.minorDeck.pop();
            g.minorUsed.push(minor2);
            groups.push(deps.spawnList(g, minor2.list, "Endless Waves — second Minor"));
        }

        g.lastWave = { title: `Turn ${g.turn} spawn`, groups, notes };
        return {
            groups,
            notes,
            entries: [`Turn ${g.turn}: Major + ${(g.escalations || []).includes(12) ? "2 Minor" : "Minor"} spawned.`],
        };
    }

    function resolveStandardSpawnWave(g, deps) {
        const groups = [];
        const notes = [];
        let guard = 0;
        let done = false;

        while (!done && guard++ < 20) {
            if (!g.majorDeck.length) {
                if (!g.bossSpawned) {
                    const boss = deps.bosses[Math.floor(deps.random() * deps.bosses.length)];
                    const sector = deps.drawSector(g);
                    const sq = deps.freeSquare(g, sector, new Set()) || `${sector}-1`;
                    g.occupied.push(sq);
                    g.board.push({ id: deps.uid(), type: `boss:${boss.id}`, sq });
                    g.boss = { ...boss, damage: 0 };
                    g.bossSpawned = true;
                    groups.push({
                        label: `BOSS — Sector ${sector}`,
                        placements: [{ type: `boss:${boss.id}`, sq }],
                        skipped: [],
                    });
                    notes.push("Return all spent Special Action cards to the Heroes that used them.");
                    notes.push("No further Enemies spawn. Enemies now ignore objectives and hunt Heroes.");
                }
                else {
                    notes.push("Boss is on the board — no spawning.");
                }
                done = true;
                break;
            }

            const card = g.majorDeck.pop();
            g.majorUsed.push(card);
            if (card.k === "spawn") {
                groups.push(deps.spawnList(g, card.list, "Major wave"));
                done = true;
            }
            else {
                groups.push({ modifier: true, k: card.k, name: card.name, text: card.text, good: card.good });
                if (card.defer === "bonusMinor") {
                    g.pendingBonusMinor = true;
                }
                if (card.k === "surge") {
                    g.spent = {};
                }
            }
        }

        if (!g.bossSpawned) {
            if (!g.minorDeck.length) {
                g.minorDeck = deps.shuffle(g.minorUsed);
                g.minorUsed = [];
            }
            if (g.minorDeck.length) {
                const mc = g.minorDeck.pop();
                g.minorUsed.push(mc);
                groups.push(deps.spawnList(g, mc.list, "Minor wave"));
            }
        }

        if (g.pendingBonusMinor && !g.bossSpawned) {
            if (!g.minorDeck.length) {
                g.minorDeck = deps.shuffle(g.minorUsed);
                g.minorUsed = [];
            }
            if (g.minorDeck.length) {
                const mc = g.minorDeck.pop();
                g.minorUsed.push(mc);
                groups.push(deps.spawnList(g, mc.list, "Bonus Minor — They Keep Coming!"));
            }
            g.pendingBonusMinor = false;
        }

        g.lastWave = { title: `Turn ${g.turn} spawn`, groups, notes };
        return { groups, notes, entries: [`Turn ${g.turn} spawn resolved.`] };
    }

    return {
        resolveHordeSpawnWave,
        resolveStandardSpawnWave,
    };
});
