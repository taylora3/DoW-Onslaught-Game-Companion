(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.OnslaughtSpawning = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    function freeSquare(g, letter, taken, deps) {
        const max = deps.sides[g.side].sectors[letter];
        const occ = g.occupied || [];
        for (let n = 1; n <= max; n++) {
            const sq = `${letter}-${n}`;
            if (!occ.includes(sq) && !taken.has(sq)) {
                return sq;
            }
        }
        return null;
    }

    function drawSector(g, deps) {
        if (!g.sectorDeck.length) {
            g.sectorDeck = deps.shuffle(g.sectorUsed);
            g.sectorUsed = [];
        }
        const s = g.sectorDeck.pop();
        g.sectorUsed.push(s);
        return s;
    }

    function spawnList(g, list, label, deps) {
        let sector = drawSector(g, { shuffle: deps.shuffle });
        const taken = new Set();
        const placements = [];
        const skipped = [];

        list.forEach(([type, n]) => {
            for (let i = 0; i < n; i++) {
                if (deps.countOnBoard(g.board, type) >= deps.enemies[type].supply) {
                    skipped.push(deps.enemies[type].name);
                    continue;
                }

                let sq = freeSquare(g, sector, taken, { sides: deps.sides });
                if (!sq) {
                    sector = drawSector(g, { shuffle: deps.shuffle });
                    sq = freeSquare(g, sector, taken, { sides: deps.sides });
                }
                if (!sq) {
                    skipped.push(deps.enemies[type].name);
                    continue;
                }

                taken.add(sq);
                g.occupied.push(sq);
                g.board.push({ id: deps.uid(), type, sq });
                placements.push({ type, sq });
            }
        });

        return { label: `${label} — Sector ${sector}`, placements, skipped };
    }

    return {
        freeSquare,
        drawSector,
        spawnList,
    };
});
