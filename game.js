class Game {
    constructor() {
        this.players = [];
        this.currentPlayerIndex = 0;
        this.currentBid = null;
        this.gamePhase = 'setup'; // setup, rolling, bidding, challenged, gameOver
        this.dicePerPlayer = 5;
        this.gameMode = 'simplified'; // 'simplified' or 'traditional'
        this.wildOnes = false; // Set based on game mode
        this.bidHistory = []; // Track bids in current round
    }

    returnToMenu() {
        this.players = [];
        this.currentPlayerIndex = 0;
        this.currentBid = null;
        this.gamePhase = 'setup';
        this.bidHistory = [];

        document.getElementById('biddingInterface').style.display = 'none';
        document.getElementById('rollDiceButton').style.display = 'none';
        document.getElementById('gameOverScreen').style.display = 'none';
        document.getElementById('newGameButton').style.display = 'block';
        document.getElementById('rulesButton').style.display = 'inline-block';
        document.getElementById('exitGameButton').style.display = 'none';

        // Show welcome, hide game elements
        document.getElementById('pirateWelcome').style.display = 'flex';
        document.getElementById('gameStatus').style.display = 'none';
        document.getElementById('currentBidDisplay').style.display = 'none';
        document.getElementById('bidHistory').style.display = 'none';
        document.getElementById('playersContainer').style.display = 'none';
        document.querySelector('.game-header').style.display = 'block';

        // Restart typewriter effect
        const pirateText = document.getElementById('pirateText');
        if (pirateText && pirateText.dataset.text && typeof typewriterEffect === 'function') {
            typewriterEffect('pirateText', pirateText.dataset.text);
        }
    }

    startNewGame(numAIPlayers, playerName = 'You', gameMode = 'simplified') {
        this.players = [];
        this.currentPlayerIndex = 0;
        this.currentBid = null;
        this.gamePhase = 'rolling';
        this.bidHistory = [];
        this.gameMode = gameMode;
        this.wildOnes = (gameMode === 'traditional'); // Wild 1s only in traditional mode

        // Pirate names by gender (matching sprites)
        const maleNames = [
            'Captain Blackbeard',
            'Calico Jack',
            'Long John Silver',
            'Captain Kidd'
        ];

        const femaleNames = [
            'Anne Bonny',
            'Mary Read',
            'Grace O\'Malley',
            'Ching Shih'
        ];

        // Sprite images for players
        const sprites = [
            'pirate-sprite-1.png',
            'pirate-sprite-2.png',
            'pirate-sprite-3.png',
            'pirate-sprite-4.png'
        ];

        // Create human player (always uses first sprite)
        this.players.push({
            name: playerName || 'You',
            isHuman: true,
            dice: [],
            diceCount: this.dicePerPlayer,
            eliminated: false,
            sprite: sprites[0],
            position: 'bottom'
        });

        // Position layouts based on number of AI players
        const positions = {
            1: ['top'],
            2: ['left', 'right'],
            3: ['left', 'top', 'right']
        };

        // Sprite gender mapping
        const spriteGenders = {
            1: 'male',   // human player sprite
            2: 'female', // left position - female sprite
            3: 'female', // top position - female sprite
            4: 'male'    // right position - male sprite
        };

        // Create AI players with gender-appropriate names
        const availableMaleNames = [...maleNames];
        const availableFemaleNames = [...femaleNames];
        const aiPositions = positions[numAIPlayers] || ['top'];

        for (let i = 0; i < numAIPlayers; i++) {
            const spriteIndex = i + 1; // Array index for sprites array
            const actualSpriteNumber = i + 2; // Actual sprite number (2, 3, 4 for AI)
            const gender = spriteGenders[actualSpriteNumber];

            // Pick name based on sprite gender
            let pirateName;
            if (gender === 'female' && availableFemaleNames.length > 0) {
                const nameIndex = Math.floor(Math.random() * availableFemaleNames.length);
                pirateName = availableFemaleNames.splice(nameIndex, 1)[0];
            } else if (availableMaleNames.length > 0) {
                const nameIndex = Math.floor(Math.random() * availableMaleNames.length);
                pirateName = availableMaleNames.splice(nameIndex, 1)[0];
            } else {
                pirateName = `Pirate ${i + 1}`;
            }

            this.players.push({
                name: pirateName,
                isHuman: false,
                dice: [],
                diceCount: this.dicePerPlayer,
                eliminated: false,
                ai: new AIPlayer(pirateName, 'medium', this.gameMode),
                sprite: sprites[spriteIndex],
                position: aiPositions[i]
            });
        }

        this.updateUI();
        this.updateFaceValueDropdown();
        this.setStatusMessage('Roll your dice to begin!');

        // Hide welcome, show game elements
        document.getElementById('pirateWelcome').style.display = 'none';
        document.getElementById('gameStatus').style.display = 'block';
        document.getElementById('rollDiceButton').style.display = 'block';
        document.getElementById('currentBidDisplay').style.display = 'block';
        document.getElementById('bidHistory').style.display = 'block';
        document.getElementById('playersContainer').style.display = 'grid';
        document.getElementById('gameOverScreen').style.display = 'none';
        document.getElementById('newGameButton').style.display = 'none';
        document.getElementById('rulesButton').style.display = 'none';
        document.getElementById('exitGameButton').style.display = 'block';
        document.querySelector('.game-header').style.display = 'none';
    }

    rollDice() {
        if (this.gamePhase !== 'rolling') return;

        // Clear bid history for new round
        this.bidHistory = [];
        this.updateBidHistory();

        // Roll dice for all players
        this.players.forEach(player => {
            if (!player.eliminated) {
                player.dice = [];
                for (let i = 0; i < player.diceCount; i++) {
                    player.dice.push(Math.floor(Math.random() * 6) + 1);
                }
            }
        });

        this.gamePhase = 'bidding';
        this.currentPlayerIndex = Math.floor(Math.random() * this.players.length);
        this.justRolled = true; // Flag to show dice animation only on first reveal

        // Skip eliminated players
        while (this.players[this.currentPlayerIndex].eliminated) {
            this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
        }

        this.updateUI();
        this.setStatusMessage(`${this.players[this.currentPlayerIndex].name}'s turn to bid`);
        document.getElementById('rollDiceButton').style.display = 'none';

        // Clear the justRolled flag after a brief delay (after animation completes)
        setTimeout(() => {
            this.justRolled = false;
        }, 600);

        this.startTurn();
    }

    startTurn() {
        const currentPlayer = this.players[this.currentPlayerIndex];
        console.log('Starting turn for:', currentPlayer.name, 'isHuman:', currentPlayer.isHuman, 'gamePhase:', this.gamePhase);

        if (currentPlayer.isHuman) {
            // Show bidding interface for human
            document.getElementById('biddingInterface').style.display = 'block';
            this.updateBidInputs();
        } else {
            // AI makes decision
            document.getElementById('biddingInterface').style.display = 'none';
            setTimeout(() => {
                this.aiTurn();
            }, 1000);
        }
    }

    aiTurn() {
        console.log('aiTurn called for player:', this.players[this.currentPlayerIndex].name);
        const currentPlayer = this.players[this.currentPlayerIndex];

        if (!currentPlayer.ai) {
            console.error('AI player missing ai property:', currentPlayer);
            return;
        }

        console.log('AI has dice:', currentPlayer.dice, 'currentBid:', this.currentBid);

        const decision = currentPlayer.ai.makeDecision(
            currentPlayer.dice,
            this.currentBid,
            this.getAllDiceCount(),
            this.wildOnes
        );

        console.log('AI decision:', decision);

        if (decision.action === 'bid') {
            this.makeBid(decision.quantity, decision.faceValue);
        } else {
            this.challenge();
        }
    }

    makeBid(quantity, faceValue) {
        console.log('makeBid called:', quantity, faceValue, 'gamePhase:', this.gamePhase);

        if (this.gamePhase !== 'bidding') {
            console.log('Wrong game phase, exiting');
            return;
        }

        const currentPlayer = this.players[this.currentPlayerIndex];

        // Validate bid
        if (this.currentBid) {
            console.log('Current bid:', this.currentBid.quantity, this.currentBid.faceValue);
            const isValid = this.isValidBid(quantity, faceValue, this.currentBid.quantity, this.currentBid.faceValue);
            console.log('Is bid valid?', isValid);

            if (!isValid) {
                if (currentPlayer.isHuman) {
                    this.setStatusMessage('Invalid bid! Must be higher than current bid.', 'error');
                } else {
                    console.error('AI made invalid bid!');
                }
                return;
            }
        }

        // Set new bid
        this.currentBid = {
            quantity: quantity,
            faceValue: faceValue,
            player: currentPlayer.name
        };

        // Add to bid history
        this.bidHistory.push({
            player: currentPlayer.name,
            quantity: quantity,
            faceValue: faceValue
        });

        this.setStatusMessage(`${currentPlayer.name} bids: ${quantity} ${faceValue}s`);

        // Update bid history display
        this.updateBidHistory();

        // Move to next player
        this.nextPlayer();
    }

    isValidBid(newQuantity, newFaceValue, oldQuantity, oldFaceValue) {
        // Bid must be higher quantity of same/higher face OR same quantity with higher face value

        if (this.gameMode === 'traditional') {
            // Traditional: 1 (Ace) > 6 > 5 > 4 > 3 > 2
            if (newQuantity > oldQuantity) return true;

            if (newQuantity === oldQuantity) {
                // Special case: 1 (Ace) is highest
                if (newFaceValue === 1) return true; // 1 beats everything
                if (oldFaceValue === 1) return false; // Can't beat 1
                // Otherwise normal comparison (6 > 5 > 4 > 3 > 2)
                return newFaceValue > oldFaceValue;
            }

            return false;
        } else {
            // Simplified: 6 > 5 > 4 > 3 > 2 > 1 (normal dice, can't decrease face)

            // Can't decrease face value, even with higher quantity
            if (newFaceValue < oldFaceValue) return false;

            // Higher quantity with same or higher face value
            if (newQuantity > oldQuantity && newFaceValue >= oldFaceValue) return true;

            // Same quantity with higher face value
            if (newQuantity === oldQuantity && newFaceValue > oldFaceValue) return true;

            return false;
        }
    }

    challenge() {
        if (this.gamePhase !== 'bidding') return;

        const challenger = this.players[this.currentPlayerIndex];
        const bidder = this.players.find(p => p.name === this.currentBid.player);

        this.gamePhase = 'challenged';
        document.getElementById('biddingInterface').style.display = 'none';

        // Reveal all dice
        this.revealAllDice();

        console.log('=== CHALLENGE RESOLUTION ===');
        console.log(`Game Mode: ${this.gameMode}, Wild 1s: ${this.wildOnes}`);
        console.log(`Bid: ${this.currentBid.quantity} ${this.currentBid.faceValue}s by ${bidder.name}`);
        console.log(`Challenger: ${challenger.name}`);

        // Show all dice
        this.players.forEach(player => {
            if (!player.eliminated) {
                console.log(`${player.name}'s dice:`, player.dice);
            }
        });

        this.setStatusMessage(`Counting ${this.currentBid.faceValue}s...`, 'info');

        // Start counting animation, then show result
        this.animateDiceCounting(bidder, this.currentBid.faceValue, (count) => {
            const bidMet = count >= this.currentBid.quantity;

            console.log(`Total count of ${this.currentBid.faceValue}s: ${count} (needed: ${this.currentBid.quantity})`);
            console.log(`Bid met: ${bidMet}`);

            let winner, loser;
            if (bidMet) {
                winner = bidder;
                loser = challenger;
                console.log(`Winner: ${winner.name} (bidder), Loser: ${loser.name} (challenger)`);
                this.setStatusMessage(`${bidder.name}'s bid was correct! Found ${count} ${this.currentBid.faceValue}s (needed ${this.currentBid.quantity}). ${challenger.name} loses a die.`, 'success');
            } else {
                winner = challenger;
                loser = bidder;
                console.log(`Winner: ${winner.name} (challenger), Loser: ${loser.name} (bidder)`);
                this.setStatusMessage(`${bidder.name}'s bid was wrong! Only ${count} ${this.currentBid.faceValue}s found (needed ${this.currentBid.quantity}). ${bidder.name} loses a die.`, 'error');
            }

            // Remove die from loser
            this.removeDie(loser);
            console.log(`${loser.name} now has ${loser.diceCount} dice`);
            console.log('========================');

            // Check if game is over
            setTimeout(() => {
                if (this.checkGameOver()) {
                    this.endGame();
                } else {
                    // Start new round
                    this.currentBid = null;
                    this.gamePhase = 'rolling';
                    this.updateUI();
                    this.setStatusMessage('Roll dice for the next round!');
                    document.getElementById('rollDiceButton').style.display = 'block';
                }
            }, 3000);
        });
    }

    animateDiceCounting(startPlayer, faceValue, callback) {
        // Build list of all dice to check, starting with the bidder
        const diceToCheck = [];
        const startIndex = this.players.indexOf(startPlayer);

        // Start with bidder, then go around the table
        for (let i = 0; i < this.players.length; i++) {
            const playerIndex = (startIndex + i) % this.players.length;
            const player = this.players[playerIndex];

            if (!player.eliminated) {
                player.dice.forEach((die, dieIndex) => {
                    diceToCheck.push({
                        playerIndex: playerIndex,
                        dieIndex: dieIndex,
                        value: die
                    });
                });
            }
        }

        let count = 0;
        let currentDiceIndex = 0;

        const highlightNext = () => {
            if (currentDiceIndex >= diceToCheck.length) {
                // Done counting, call callback with final count
                callback(count);
                return;
            }

            const dice = diceToCheck[currentDiceIndex];
            const player = this.players[dice.playerIndex];

            // Check if this die matches (considering wild 1s)
            const matches = (this.wildOnes && dice.value === 1 && faceValue !== 1) || dice.value === faceValue;

            if (matches) {
                count++;

                // Highlight the die
                const playerAreas = document.querySelectorAll('.player-area');
                const playerArea = playerAreas[dice.playerIndex];
                if (playerArea) {
                    const diceElements = playerArea.querySelectorAll('.die');
                    const dieElement = diceElements[dice.dieIndex];
                    if (dieElement) {
                        dieElement.classList.add('counting');
                    }
                }

                // Update status with count
                this.setStatusMessage(`Counting ${faceValue}s... Found ${count}`, 'info');
            }

            currentDiceIndex++;
            setTimeout(highlightNext, 400); // 400ms between each die
        };

        highlightNext();
    }

    countFaceValue(faceValue) {
        let count = 0;
        let wildCount = 0;
        let regularCount = 0;

        this.players.forEach(player => {
            if (!player.eliminated) {
                player.dice.forEach(die => {
                    if (this.wildOnes && die === 1 && faceValue !== 1) {
                        // Wild 1s count as any face value (except when bidding on 1s themselves)
                        count++;
                        wildCount++;
                    } else if (die === faceValue) {
                        count++;
                        regularCount++;
                    }
                });
            }
        });

        console.log(`Counting ${faceValue}s: ${regularCount} regular + ${wildCount} wild 1s = ${count} total (wildOnes=${this.wildOnes})`);
        return count;
    }

    getAllDiceCount() {
        let total = 0;
        this.players.forEach(player => {
            if (!player.eliminated) {
                total += player.diceCount;
            }
        });
        return total;
    }

    removeDie(player) {
        if (player.diceCount > 0) {
            player.diceCount--;
            if (player.diceCount === 0) {
                player.eliminated = true;
            }
        }
    }

    checkGameOver() {
        const activePlayers = this.players.filter(p => !p.eliminated);
        return activePlayers.length === 1;
    }

    endGame() {
        this.gamePhase = 'gameOver';
        const winner = this.players.find(p => !p.eliminated);
        document.getElementById('gameOverMessage').textContent = `${winner.name} Wins!`;
        document.getElementById('gameOverScreen').style.display = 'block';
    }

    nextPlayer() {
        let attempts = 0;
        do {
            this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
            attempts++;
            if (attempts > this.players.length) {
                console.error('Could not find non-eliminated player');
                return;
            }
        } while (this.players[this.currentPlayerIndex].eliminated);

        this.updateUI();
        this.setStatusMessage(`${this.players[this.currentPlayerIndex].name}'s turn`);
        this.startTurn();
    }

    revealAllDice() {
        // Update UI to show all dice
        this.updateUI(true);
    }

    updateFaceValueDropdown() {
        // Update the face value display for traditional mode to show "(Ace)"
        const input = document.getElementById('bidFaceValue');
        if (this.gameMode === 'traditional' && input.value === '1') {
            input.value = '1 (Ace)';
        }
    }

    // Get the next higher face value according to game mode ranking
    getNextHigherFaceValue(currentValue) {
        // Parse out "(Ace)" if present
        const numValue = parseInt(currentValue);

        if (this.gameMode === 'traditional') {
            // Traditional ranking: 1 > 6 > 5 > 4 > 3 > 2 (highest to lowest)
            const ranking = [1, 6, 5, 4, 3, 2];
            const currentIndex = ranking.indexOf(numValue);
            if (currentIndex > 0) {
                const newValue = ranking[currentIndex - 1];
                return newValue === 1 ? '1 (Ace)' : newValue;
            }
            return null; // Already at highest
        } else {
            // Simplified ranking: 6 > 5 > 4 > 3 > 2 > 1 (highest to lowest)
            const ranking = [6, 5, 4, 3, 2, 1];
            const currentIndex = ranking.indexOf(numValue);
            if (currentIndex > 0) {
                return ranking[currentIndex - 1];
            }
            return null; // Already at highest
        }
    }

    // Get the next lower face value according to game mode ranking
    getNextLowerFaceValue(currentValue) {
        // Parse out "(Ace)" if present
        const numValue = parseInt(currentValue);

        if (this.gameMode === 'traditional') {
            // Traditional ranking: 1 > 6 > 5 > 4 > 3 > 2 (highest to lowest)
            const ranking = [1, 6, 5, 4, 3, 2];
            const currentIndex = ranking.indexOf(numValue);
            if (currentIndex < ranking.length - 1) {
                return ranking[currentIndex + 1];
            }
            return null; // Already at lowest
        } else {
            // Simplified ranking: 6 > 5 > 4 > 3 > 2 > 1 (highest to lowest)
            const ranking = [6, 5, 4, 3, 2, 1];
            const currentIndex = ranking.indexOf(numValue);
            if (currentIndex < ranking.length - 1) {
                return ranking[currentIndex + 1];
            }
            return null; // Already at lowest
        }
    }

    updateBidInputs() {
        if (!this.currentBid) {
            document.getElementById('bidQuantity').value = 1;
            document.getElementById('bidFaceValue').value = this.gameMode === 'traditional' ? 2 : 6;
            return;
        }

        const minQuantity = this.currentBid.quantity;
        const minFaceValue = this.currentBid.faceValue;

        if (this.gameMode === 'traditional') {
            // Traditional: 1 is highest
            if (minFaceValue === 1) {
                // Already at highest, must increase quantity
                document.getElementById('bidQuantity').value = minQuantity + 1;
                document.getElementById('bidFaceValue').value = 2;
            } else if (minFaceValue === 6) {
                // Can go to 1 (highest)
                document.getElementById('bidQuantity').value = minQuantity;
                document.getElementById('bidFaceValue').value = 1;
            } else {
                // Can increase normally
                document.getElementById('bidQuantity').value = minQuantity;
                document.getElementById('bidFaceValue').value = minFaceValue + 1;
            }
        } else {
            // Simplified: 6 is highest
            if (minFaceValue === 6) {
                // Already at highest, must increase quantity
                document.getElementById('bidQuantity').value = minQuantity + 1;
                document.getElementById('bidFaceValue').value = 6;
            } else {
                // Can increase face value
                document.getElementById('bidQuantity').value = minQuantity;
                document.getElementById('bidFaceValue').value = minFaceValue + 1;
            }
        }
    }

    updateUI(revealAll = false) {
        const container = document.getElementById('playersContainer');
        container.innerHTML = '';

        this.players.forEach((player, index) => {
            const playerDiv = document.createElement('div');
            playerDiv.className = `player-area position-${player.position} ${player.isHuman ? 'human-player' : 'ai-player'} ${index === this.currentPlayerIndex && this.gamePhase === 'bidding' ? 'active' : ''} ${player.eliminated ? 'eliminated' : ''}`;

            // Add sprite image
            if (player.sprite) {
                const spriteImg = document.createElement('img');
                spriteImg.src = player.sprite;
                spriteImg.alt = player.name;
                spriteImg.className = 'player-sprite';
                playerDiv.appendChild(spriteImg);
            }

            const playerName = document.createElement('h3');
            playerName.textContent = player.name;
            if (player.eliminated) {
                playerName.textContent += ' (Eliminated)';
            }
            playerDiv.appendChild(playerName);

            const diceCount = document.createElement('p');
            diceCount.className = 'dice-count';
            diceCount.textContent = `Dice: ${player.diceCount}`;
            playerDiv.appendChild(diceCount);

            const diceContainer = document.createElement('div');
            diceContainer.className = 'dice-container';

            if (player.dice.length > 0) {
                player.dice.forEach((die, i) => {
                    const dieElement = document.createElement('div');
                    // Only add 'revealed' class (with animation) on first reveal after rolling
                    const shouldAnimate = (revealAll || player.isHuman) && this.justRolled;
                    dieElement.className = `die ${revealAll || player.isHuman ? (shouldAnimate ? 'revealed' : '') : 'hidden'}`;
                    // Show actual value for human or when revealing, otherwise show ?
                    dieElement.textContent = (revealAll || player.isHuman) ? die : '?';
                    diceContainer.appendChild(dieElement);
                });
            } else {
                // Show placeholder dice
                for (let i = 0; i < player.diceCount; i++) {
                    const dieElement = document.createElement('div');
                    dieElement.className = 'die placeholder';
                    dieElement.textContent = '?';
                    diceContainer.appendChild(dieElement);
                }
            }

            playerDiv.appendChild(diceContainer);
            container.appendChild(playerDiv);
        });

        // Update current bid display
        if (this.currentBid) {
            document.getElementById('currentBid').textContent =
                `${this.currentBid.quantity} ${this.currentBid.faceValue}s by ${this.currentBid.player}`;
        } else {
            document.getElementById('currentBid').textContent = 'None';
        }
    }

    setStatusMessage(message, type = 'info') {
        const statusEl = document.getElementById('statusMessage');
        statusEl.textContent = message;
        statusEl.className = `status-${type}`;
    }

    updateBidHistory() {
        const historyEl = document.getElementById('bidHistoryList');
        if (!historyEl) return;

        if (this.bidHistory.length === 0) {
            historyEl.innerHTML = '<li class="no-bids">No bids yet this round</li>';
            return;
        }

        historyEl.innerHTML = this.bidHistory.map((bid, index) => {
            return `<li><strong>${bid.player}:</strong> ${bid.quantity} ${bid.faceValue}s</li>`;
        }).join('');

        // Auto-scroll to bottom of bid history using requestAnimationFrame for better timing
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                const historyList = document.getElementById('bidHistoryList');
                if (historyList) {
                    historyList.scrollTop = historyList.scrollHeight;
                }
            });
        });
    }
}
