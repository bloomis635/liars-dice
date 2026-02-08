class AIPlayer {
    constructor(name, difficulty = 'medium', gameMode = 'simplified') {
        this.name = name;
        this.difficulty = difficulty; // 'easy', 'medium', 'hard'
        this.gameMode = gameMode; // 'simplified' or 'traditional'
    }

    // Helper: Get next valid face value
    getNextFaceValue(currentFaceValue) {
        if (this.gameMode === 'traditional') {
            // Traditional: 1 (Ace) > 6 > 5 > 4 > 3 > 2
            if (currentFaceValue === 1) return null; // Can't go higher than Ace
            if (currentFaceValue === 6) return 1; // After 6 comes Ace (highest)
            return currentFaceValue + 1; // 2->3, 3->4, etc.
        } else {
            // Simplified: 6 > 5 > 4 > 3 > 2 > 1
            if (currentFaceValue === 6) return null; // Can't go higher than 6
            return currentFaceValue + 1; // Increment normally
        }
    }

    makeDecision(ownDice, currentBid, totalDiceCount, wildOnes) {
        if (!currentBid) {
            // Opening bid
            return this.makeOpeningBid(ownDice, totalDiceCount, wildOnes);
        }

        // Calculate probability of current bid being true
        const probability = this.calculateProbability(
            ownDice,
            currentBid.quantity,
            currentBid.faceValue,
            totalDiceCount,
            wildOnes
        );

        // Decide whether to challenge or bid
        const challengeThreshold = this.getChallengeThreshold();

        if (probability < challengeThreshold) {
            return { action: 'challenge' };
        } else {
            // Make a higher bid
            return this.makeHigherBid(ownDice, currentBid, totalDiceCount, wildOnes);
        }
    }

    makeOpeningBid(ownDice, totalDiceCount, wildOnes) {
        // Count own dice
        const diceCounts = this.countOwnDice(ownDice, wildOnes);
        
        // Find the face value with most occurrences in own dice
        let maxCount = 0;
        let bestFaceValue = 1;
        for (let face = 1; face <= 6; face++) {
            const count = diceCounts[face] || 0;
            if (count > maxCount) {
                maxCount = count;
                bestFaceValue = face;
            }
        }

        // Estimate how many might be in other players' dice
        const estimatedOthers = Math.floor((totalDiceCount - ownDice.length) / 6);
        const quantity = Math.max(1, maxCount + estimatedOthers);

        return {
            action: 'bid',
            quantity: quantity,
            faceValue: bestFaceValue
        };
    }

    makeHigherBid(ownDice, currentBid, totalDiceCount, wildOnes) {
        const currentQuantity = currentBid.quantity;
        const currentFaceValue = currentBid.faceValue;

        // Strategy based on difficulty
        if (this.difficulty === 'easy') {
            return this.makeRandomValidBid(currentQuantity, currentFaceValue);
        } else if (this.difficulty === 'medium') {
            return this.makeStrategicBid(ownDice, currentBid, totalDiceCount, wildOnes);
        } else {
            return this.makeOptimalBid(ownDice, currentBid, totalDiceCount, wildOnes);
        }
    }

    makeRandomValidBid(currentQuantity, currentFaceValue) {
        const nextFace = this.getNextFaceValue(currentFaceValue);

        if (nextFace !== null) {
            // Can increase face value
            return {
                action: 'bid',
                quantity: currentQuantity,
                faceValue: nextFace
            };
        } else {
            // Already at highest, must increase quantity
            if (this.gameMode === 'traditional') {
                return {
                    action: 'bid',
                    quantity: currentQuantity + 1,
                    faceValue: 2 // Start back at lowest
                };
            } else {
                return {
                    action: 'bid',
                    quantity: currentQuantity + 1,
                    faceValue: 6 // Stay at highest
                };
            }
        }
    }

    makeStrategicBid(ownDice, currentBid, totalDiceCount, wildOnes) {
        const diceCounts = this.countOwnDice(ownDice, wildOnes);
        const currentQuantity = currentBid.quantity;
        const currentFaceValue = currentBid.faceValue;

        let bestFaceValue = null;
        let bestCount = 0;

        // Check all possible higher face values
        let checkFace = currentFaceValue;
        const highestFace = this.gameMode === 'traditional' ? 1 : 6;

        while (true) {
            const nextFace = this.getNextFaceValue(checkFace);
            if (nextFace === null) break; // Can't go higher

            const count = diceCounts[nextFace] || 0;
            if (count > bestCount) {
                bestCount = count;
                bestFaceValue = nextFace;
            }

            checkFace = nextFace;
            if (nextFace === highestFace) break; // Reached the highest
        }

        // If we can bid on a face value we have, do that
        if (bestFaceValue !== null && bestCount > 0) {
            const estimatedOthers = Math.floor((totalDiceCount - ownDice.length) / 6);
            const quantity = Math.max(currentQuantity, bestCount + estimatedOthers);

            return {
                action: 'bid',
                quantity: quantity,
                faceValue: bestFaceValue
            };
        }

        // Otherwise, just make a minimal valid bid
        const nextFace = this.getNextFaceValue(currentFaceValue);
        if (nextFace !== null) {
            return {
                action: 'bid',
                quantity: currentQuantity,
                faceValue: nextFace
            };
        } else {
            // Already at highest, must increase quantity
            if (this.gameMode === 'traditional') {
                return {
                    action: 'bid',
                    quantity: currentQuantity + 1,
                    faceValue: 2 // Start back at lowest
                };
            } else {
                return {
                    action: 'bid',
                    quantity: currentQuantity + 1,
                    faceValue: 6 // Stay at highest
                };
            }
        }
    }

    makeOptimalBid(ownDice, currentBid, totalDiceCount, wildOnes) {
        // Advanced strategy: calculate expected value for different bids
        const diceCounts = this.countOwnDice(ownDice, wildOnes);
        const currentQuantity = currentBid.quantity;
        const currentFaceValue = currentBid.faceValue;

        let bestBid = null;
        let bestScore = -Infinity;
        const highestFace = this.gameMode === 'traditional' ? 1 : 6;

        // Try different face value options
        let checkFace = currentFaceValue;
        while (true) {
            const nextFace = this.getNextFaceValue(checkFace);
            if (nextFace === null) break;

            const ownCount = diceCounts[nextFace] || 0;
            const estimatedTotal = this.estimateTotalCount(ownCount, totalDiceCount - ownDice.length, nextFace, wildOnes);

            if (estimatedTotal >= currentQuantity) {
                const score = estimatedTotal - currentQuantity;
                if (score > bestScore) {
                    bestScore = score;
                    bestBid = {
                        action: 'bid',
                        quantity: currentQuantity,
                        faceValue: nextFace
                    };
                }
            }

            checkFace = nextFace;
            if (nextFace === highestFace) break; // Reached the highest
        }

        // Also consider increasing quantity on current face value
        const ownCountCurrent = diceCounts[currentFaceValue] || 0;
        const estimatedTotalCurrent = this.estimateTotalCount(ownCountCurrent, totalDiceCount - ownDice.length, currentFaceValue, wildOnes);

        if (estimatedTotalCurrent >= currentQuantity + 1) {
            const score = estimatedTotalCurrent - (currentQuantity + 1);
            if (score > bestScore) {
                bestBid = {
                    action: 'bid',
                    quantity: currentQuantity + 1,
                    faceValue: currentFaceValue
                };
            }
        }

        // If no good bid found, make minimal increase
        if (!bestBid) {
            const nextFace = this.getNextFaceValue(currentFaceValue);
            if (nextFace !== null) {
                bestBid = {
                    action: 'bid',
                    quantity: currentQuantity,
                    faceValue: nextFace
                };
            } else {
                // Already at highest, must increase quantity
                if (this.gameMode === 'traditional') {
                    bestBid = {
                        action: 'bid',
                        quantity: currentQuantity + 1,
                        faceValue: 2 // Start back at lowest
                    };
                } else {
                    bestBid = {
                        action: 'bid',
                        quantity: currentQuantity + 1,
                        faceValue: 6 // Stay at highest
                    };
                }
            }
        }

        return bestBid;
    }

    calculateProbability(ownDice, bidQuantity, bidFaceValue, totalDiceCount, wildOnes) {
        const ownCount = this.countFaceValueInDice(ownDice, bidFaceValue, wildOnes);
        const otherDiceCount = totalDiceCount - ownDice.length;
        const neededFromOthers = Math.max(0, bidQuantity - ownCount);

        if (neededFromOthers === 0) return 1.0;
        if (neededFromOthers > otherDiceCount) return 0.0;

        // Simplified probability calculation
        // Each other die has probability of being the face value (or wild 1)
        const probPerDie = wildOnes && bidFaceValue !== 1 ? (1/6 + 1/6) : 1/6;
        
        // Binomial probability approximation
        const expected = otherDiceCount * probPerDie;
        const variance = otherDiceCount * probPerDie * (1 - probPerDie);
        const stdDev = Math.sqrt(variance);
        
        // Normal approximation
        const z = (neededFromOthers - expected) / (stdDev + 0.001);
        const probability = 1 - this.normalCDF(z);

        return Math.max(0, Math.min(1, probability));
    }

    normalCDF(z) {
        // Approximation of standard normal CDF
        return 0.5 * (1 + Math.sign(z) * Math.sqrt(1 - Math.exp(-2 * z * z / Math.PI)));
    }

    countFaceValueInDice(dice, faceValue, wildOnes) {
        let count = 0;
        dice.forEach(die => {
            if (wildOnes && die === 1 && faceValue !== 1) {
                count++;
            } else if (die === faceValue) {
                count++;
            }
        });
        return count;
    }

    countOwnDice(ownDice, wildOnes) {
        const counts = {};
        for (let i = 1; i <= 6; i++) {
            counts[i] = 0;
        }
        
        ownDice.forEach(die => {
            counts[die]++;
            if (wildOnes && die === 1) {
                // Wild 1s count for all face values
                for (let i = 2; i <= 6; i++) {
                    counts[i]++;
                }
            }
        });
        
        return counts;
    }

    estimateTotalCount(ownCount, otherDiceCount, faceValue, wildOnes) {
        const probPerDie = wildOnes && faceValue !== 1 ? (1/6 + 1/6) : 1/6;
        const estimatedOthers = otherDiceCount * probPerDie;
        return Math.floor(ownCount + estimatedOthers);
    }

    getChallengeThreshold() {
        switch (this.difficulty) {
            case 'easy':
                return 0.3; // Challenge more often
            case 'medium':
                return 0.2; // Moderate challenge threshold
            case 'hard':
                return 0.15; // Challenge less often, more strategic
            default:
                return 0.2;
        }
    }
}
