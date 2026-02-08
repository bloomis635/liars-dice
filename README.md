# Liar's Dice - Pirate Edition

A web-based implementation of Liar's Dice (also known as Perudo) with a retro 90s pirate computer game aesthetic.

## Game Rules

### Objective
Be the last player with dice remaining!

### Setup
- Each player starts with 5 dice
- Players roll their dice and can only see their own dice
- The game proceeds in rounds

### Gameplay

1. **Rolling Phase**: All players roll their dice simultaneously. Each player can only see their own dice.

2. **Bidding Phase**: Players take turns making bids about the total number of a specific face value across ALL players' dice combined.
   - Example: "Eight 4s" means you're claiming there are at least 8 dice showing the number 4 across all players' dice.
   - Each new bid must be higher than the previous bid:
     - Higher quantity of the same face value, OR
     - Same quantity of a higher face value
   - Face values are ranked: 1 (Ace, highest) > 6 > 5 > 4 > 3 > 2

3. **Wild 1s**: In this version, 1s are wild and count as any face value (except when bidding on 1s themselves).

4. **Challenging**: Instead of making a bid, a player can challenge the current bid by clicking "Challenge!"

5. **Resolution**: When a bid is challenged:
   - All dice are revealed
   - The face value is counted across all dice (including wild 1s)
   - If the bid is met or exceeded: The bidder wins, challenger loses a die
   - If the bid is not met: The challenger wins, bidder loses a die

6. **Elimination**: When a player loses all their dice, they are eliminated.

7. **Victory**: The last player with dice remaining wins the game!

## How to Play

1. Open `index.html` in a web browser
2. Click "New Game"
3. Choose the number of AI opponents (1-3)
4. Click "Roll Dice" to start the first round
5. When it's your turn:
   - Enter a quantity and select a face value
   - Click "Bid" to make your bid, OR
   - Click "Challenge!" if you think the current bid is too high
6. Continue until one player remains!

## Features

- **90s Pirate Aesthetic**: Retro pixel-style fonts, weathered wood textures, gold accents, and atmospheric colors
- **AI Opponents**: Play against 1-3 AI players with medium difficulty
- **Visual Feedback**: Clear indicators for active players, dice reveals, and game status
- **Responsive Design**: Works on desktop and mobile devices

## Technical Details

- Pure vanilla JavaScript (no frameworks)
- Modular class-based architecture
- CSS-based styling with retro effects
- No external dependencies (except Google Fonts for pixel fonts)

## Files

- `index.html` - Main HTML structure
- `game.js` - Core game logic and state management
- `ai.js` - AI opponent decision-making logic
- `styles.css` - 90s pirate-themed styling
- `README.md` - This file

## Future Enhancements

Potential additions for future phases:
- Multiple AI difficulty levels (easy, medium, hard)
- Sound effects (dice rolling, challenge calls)
- Background music (sea shanties)
- Particle effects for dice rolls
- Victory/defeat animations
- Customizable starting dice count
- Statistics tracking

Enjoy the game, ye scallywag! 🏴‍☠️
