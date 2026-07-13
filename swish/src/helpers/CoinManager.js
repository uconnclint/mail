const CoinManager = {
    getBalance() {
        return SaveManager.getCoins();
    },

    awardForShot(tier, result) {
        if (result === 'swish') {
            return TIERS[tier].coinSwish;
        }
        if (result === 'bank') {
            return TIERS[tier].coinBank;
        }
        return 0;
    },

    calculateFinalBonus(gameState, stats) {
        let bonus = 0;
        if (gameState.playerScore > gameState.opponentScore) {
            bonus += WIN_BONUS_COINS;
        }
        if ((stats.wrongAnswers + stats.timeouts) === 0) {
            bonus += PERFECT_BONUS_COINS;
        }
        return bonus;
    }
};
