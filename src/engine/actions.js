(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.OnslaughtActions = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    function destroyOne(g, type, deps) {
        const idx = g.board.map(e => e.type).lastIndexOf(type);
        if (idx === -1) {
            return [];
        }
        g.board.splice(idx, 1);
        return [`${deps.enemies[type].name} destroyed.`];
    }

    function addOne(g, type, deps) {
        if (deps.countOnBoard(g.board, type) >= deps.enemies[type].supply) {
            return false;
        }
        g.board.push({ id: deps.uid(), type, sq: "manual" });
        return true;
    }

    function bossWound(g, delta) {
        if (!g.boss) {
            return [];
        }
        g.boss.damage = Math.max(0, Math.min(g.boss.wounds, g.boss.damage + delta));
        if (g.boss.damage >= g.boss.wounds) {
            const name = g.boss.name;
            g.board = g.board.filter(x => !x.type.startsWith("boss:"));
            g.boss = null;
            g.bossDestroyed = true;
            return [`${name} destroyed — play the turn out; victory is confirmed at end of turn.`];
        }
        return [];
    }

    function heroWound(g, id, delta, deps) {
        const h = deps.heroes.find(x => x.id === id);
        const st = g.heroState[id];
        if (!h || !st) {
            return [];
        }
        st.damage = Math.max(0, Math.min(h.wounds, st.damage + delta));

        if (st.damage >= h.wounds && !st.injured) {
            st.injured = true;
            return [`${h.short} is Injured — flip the datacard.`];
        }

        if (st.damage < h.wounds && st.injured) {
            st.injured = false;
            return [`${h.short} is no longer Injured.`];
        }

        return [];
    }

    function chooseCard(g, heroId, cardId) {
        g.chosen = g.chosen || {};
        g.spent = g.spent || {};

        const prev = g.chosen[heroId];
        if (prev === "special" && g.spent[heroId] === g.turn) {
            delete g.spent[heroId];
        }

        if (prev === cardId) {
            delete g.chosen[heroId];
            return;
        }

        g.chosen[heroId] = cardId;
        if (cardId === "special") {
            g.spent[heroId] = g.turn;
        }
    }

    function toggleActivated(g, key) {
        g.activated = g.activated.includes(key)
            ? g.activated.filter(k => k !== key)
            : [...g.activated, key];
    }

    function toggleSquare(g, sq) {
        const occ = g.occupied || [];
        g.occupied = occ.includes(sq) ? occ.filter(x => x !== sq) : [...occ, sq];
    }

    function clearSquares(g) {
        g.occupied = [];
        return ["Deployment squares cleared."];
    }

    return {
        destroyOne,
        addOne,
        bossWound,
        heroWound,
        chooseCard,
        toggleActivated,
        toggleSquare,
        clearSquares,
    };
});
