const MathProblemGenerator = {
    generate(tierKey) {
        const tier = TIERS[tierKey] || TIERS.rookie;
        const operation = Math.random() < 0.5 ? '+' : '-';
        let a;
        let b;
        let correctAnswer;

        if (operation === '+') {
            [a, b] = this.generateAdditionOperands(tier.mathRange);
            correctAnswer = a + b;
        } else {
            [a, b] = this.generateSubtractionOperands(tier.mathRange);
            correctAnswer = a - b;
        }

        const answers = this.buildAnswers(a, b, operation, correctAnswer, tier.mathRange);

        return {
            text: `${a} ${operation} ${b} = ?`,
            correctAnswer,
            answers
        };
    },

    generateAdditionOperands(range) {
        if (range.max <= 20) {
            const a = Phaser.Math.Between(1, 19);
            const b = Phaser.Math.Between(1, Math.max(1, 20 - a));
            return [a, b];
        }

        const min = range.min;
        const max = range.max - 1;
        let a = Phaser.Math.Between(min, max);
        let b = Phaser.Math.Between(min, max);
        let guard = 0;
        while (a + b > range.max && guard < 80) {
            a = Phaser.Math.Between(min, max);
            b = Phaser.Math.Between(min, max);
            guard += 1;
        }

        if (a + b > range.max) {
            b = Math.max(1, range.max - a);
        }

        return [a, b];
    },

    generateSubtractionOperands(range) {
        const a = Phaser.Math.Between(Math.max(range.min + 1, 2), range.max);
        const b = Phaser.Math.Between(range.min, a - 1);
        return [a, b];
    },

    buildAnswers(a, b, operation, correctAnswer, range) {
        const answerSet = new Set([correctAnswer]);
        const addDistractor = (value) => {
            const clean = Math.max(1, Math.round(Math.abs(value)));
            if (clean !== correctAnswer) {
                answerSet.add(clean);
            }
        };

        const wrongOperation = operation === '+' ? a - b : a + b;
        addDistractor(wrongOperation);
        addDistractor(correctAnswer + (Math.random() < 0.5 ? -10 : 10));
        addDistractor(correctAnswer + (Math.random() < 0.5 ? -1 : 1));

        let attempts = 0;
        while (answerSet.size < 4 && attempts < 100) {
            const spread = range.max <= 20 ? 8 : range.max <= 100 ? 25 : 120;
            const candidate = correctAnswer + Phaser.Math.Between(-spread, spread);
            addDistractor(candidate);
            attempts += 1;
        }

        while (answerSet.size < 4) {
            addDistractor(correctAnswer + answerSet.size + 1);
        }

        return Phaser.Utils.Array.Shuffle(Array.from(answerSet)).slice(0, 4);
    }
};
