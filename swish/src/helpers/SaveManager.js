const SaveManager = {
    safeRead(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : value;
        } catch (error) {
            return fallback;
        }
    },

    safeWrite(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (error) {
            // Private browsing or school-device storage policies can reject writes.
        }
    },

    getCoins: () => parseInt(SaveManager.safeRead('swish_totalCoins', '0'), 10) || 0,

    setCoins: (n) => SaveManager.safeWrite('swish_totalCoins', String(Math.max(0, Math.floor(n)))),

    addCoins: (n) => {
        const coins = SaveManager.getCoins() + Math.floor(n);
        SaveManager.setCoins(coins);
        return coins;
    },

    spendCoins: (n) => {
        const current = SaveManager.getCoins();
        if (current < n) {
            return false;
        }
        SaveManager.setCoins(current - n);
        return true;
    },

    getOwned: (category) => {
        try {
            const owned = JSON.parse(SaveManager.safeRead('swish_owned' + category, '["default"]'));
            return Array.isArray(owned) && owned.length ? owned : ['default'];
        } catch (error) {
            return ['default'];
        }
    },

    addOwned: (category, id) => {
        const owned = SaveManager.getOwned(category);
        if (!owned.includes(id)) {
            owned.push(id);
            SaveManager.safeWrite('swish_owned' + category, JSON.stringify(owned));
        }
    },

    getEquipped: (category) => SaveManager.safeRead('swish_equipped' + category, 'default') || 'default',

    setEquipped: (category, id) => SaveManager.safeWrite('swish_equipped' + category, id),

    getBestScore: (tier) => {
        try {
            const scores = JSON.parse(SaveManager.safeRead('swish_bestScore', '{}'));
            return scores[tier] || 0;
        } catch (error) {
            return 0;
        }
    },

    setBestScore: (tier, score) => {
        let scores = {};
        try {
            scores = JSON.parse(SaveManager.safeRead('swish_bestScore', '{}'));
        } catch (error) {
            scores = {};
        }

        if (score > (scores[tier] || 0)) {
            scores[tier] = score;
            SaveManager.safeWrite('swish_bestScore', JSON.stringify(scores));
        }
    },

    getGamesPlayed: () => parseInt(SaveManager.safeRead('swish_gamesPlayed', '0'), 10) || 0,

    incrementGamesPlayed: () => {
        const games = SaveManager.getGamesPlayed() + 1;
        SaveManager.safeWrite('swish_gamesPlayed', String(games));
        return games;
    },

    getTotalBaskets: () => parseInt(SaveManager.safeRead('swish_totalBaskets', '0'), 10) || 0,

    addTotalBaskets: (n) => {
        const baskets = SaveManager.getTotalBaskets() + Math.max(0, Math.floor(n));
        SaveManager.safeWrite('swish_totalBaskets', String(baskets));
        return baskets;
    },

    isMuted: () => SaveManager.safeRead('swish_muted', 'false') === 'true',

    setMuted: (muted) => SaveManager.safeWrite('swish_muted', muted ? 'true' : 'false')
};
