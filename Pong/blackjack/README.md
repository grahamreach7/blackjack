# Student vs Professor Weltman

A casino-style blackjack game where you play against Professor Weltman.

## How to Play

- Your total fund starts at $100,000 and persists across sessions.
- Enter your stake amount from your current fund and click "Begin".
- Your bankroll is displayed at the top.
- Place a bet using the bet buttons ($10, $25, $50, $100, $250) or enter a custom amount in the input field.
- You (Student) and Professor Weltman are dealt 2 cards each.
- You can hit (draw another card) or stand (keep your current hand).
- Professor Weltman automatically plays after your turn, hitting until reaching 17 or higher.
- The goal is to get as close to 21 as possible without busting (going over 21).
- Aces can be 1 or 11.
- Face cards (J, Q, K) are worth 10.
- When both have stood or one busts, the game ends and your bankroll is updated based on the result.
- Blackjack pays 3:2, regular win pays 2:1, tie returns bet, loss loses bet.
- Return to menu to cash out your remaining bankroll back to your fund.

## Features

- Immersive poker and casino atmosphere with dark backgrounds, gold accents, and wood textures
- Elegant serif fonts and glowing text effects
- Realistic card designs with hover animations
- Chip-like button styling with metallic gradients
- Dynamic lighting effects and shadows
- Money system with betting and bankroll tracking
- CPU opponent (Professor Weltman) with basic strategy (stands on 17+)
- Smooth animations and hover effects
- Automatic score calculation
- Win/lose/tie detection, including blackjack payouts

## Usage

Open `index.html` in a web browser to start the game.

Click "Begin" on the main menu to start a new game.

Click "Hit" to draw another card, "Stand" to keep your current hand.

The CPU will play automatically after your turn.

Click "Back to Menu" to return to the main menu and start a new session.

## Files

- `index.html`: The main HTML file.
- `style.css`: Styles for the game.
- `script.js`: Game logic in JavaScript.

## Troubleshooting

- Ensure JavaScript is enabled in your browser.
- If cards don't display properly, check that Unicode symbols are supported.