# Liar's Dice - Development Guidelines

## Critical UI Requirements

### Bidding Interface
- **Quantity and Face Value inputs must NOT be dropdown menus**
- Both fields must use clickable up/down arrows (spinner interface)
- Face Value should order values by rank (highest to lowest):
  - Simplified mode: 6, 5, 4, 3, 2, 1
  - Traditional mode: 1 (Ace), 6, 5, 4, 3, 2
- Both inputs must be visually aligned and match in size/style

## Game Modes

### Simplified Mode
- Face value ranking: 6 > 5 > 4 > 3 > 2 > 1
- No wild 1s
- Cannot decrease face value even with higher quantity

### Traditional Mode
- Face value ranking: 1 (Ace) > 6 > 5 > 4 > 3 > 2
- Wild 1s count as any face value (except when bidding on 1s)
- Can bid higher quantity with any face value
