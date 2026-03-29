class Card {
    constructor(suit, value) {
        this.suit = suit;
        this.value = value;
    }

    getValue() {
        if (['J', 'Q', 'K'].includes(this.value)) return 10;
        return parseInt(this.value);
    }

    toString() {
        return this.value + this.suit;
    }
}

class Deck {
    constructor() {
        this.cards = [];
        const suits = ['♠', '♥', '♦', '♣'];
        const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        for (let suit of suits) {
            for (let value of values) {
                this.cards.push(new Card(suit, value));
            }
        }
        this.shuffle();
    }

    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    deal() {
        return this.cards.pop();
    }
}

class Player {
    constructor(name) {
        this.name = name;
        this.hand = [];
        this.stood = false;
    }

    addCard(card) {
        this.hand.push(card);
    }

    getScore() {
        let score = 0;
        for (let card of this.hand) {
            score += card.getValue();
        }
        return score;
    }

    isBust() {
        return this.getScore() > 21;
    }

    isBlackjack() {
        return this.hand.length === 2 && this.getScore() === 21;
    }
}

class Game {
    constructor() {
        this.deck = new Deck();
        this.player = new Player('Player');
        this.cpu = new Player('Professor Weltman');
        this.gameOver = false;
        this.bankroll = 0;
        this.currentBet = 0;
        this.dealerHoleCardRevealed = false;
    }

    setBankroll(amount) {
        this.bankroll = amount;
        this.updateBankrollDisplay();
    }

    updateBankrollDisplay() {
        document.getElementById('bankroll').textContent = 'Bankroll: $' + this.bankroll;
    }

    init() {
        this.deck = new Deck();
        this.player = new Player('Player');
        this.cpu = new Player('Professor Weltman');
        this.gameOver = false;
        this.currentBet = 0;
        this.dealerHoleCardRevealed = false;
        this.showBetSection();
        this.updateBetButtons();
    }

    showBetSection() {
        document.getElementById('bet-section').style.display = 'block';
        document.getElementById('players').style.display = 'none';
        document.getElementById('message').textContent = '';
    }

    placeBet(amount) {
        if (amount > this.bankroll) {
            alert('Insufficient funds!');
            return;
        }
        this.currentBet = amount;
        this.bankroll -= amount;
        this.updateBankrollDisplay();
        this.startGame();
    }

    startGame() {
        document.getElementById('bet-section').style.display = 'none';
        document.getElementById('players').style.display = 'block';
        this.dealInitialCards();
        this.updateUI();
        this.enableButtons();
    }

    dealInitialCards() {
        // Player gets both cards face up
        this.player.addCard(this.deck.deal());
        this.player.addCard(this.deck.deal());
        
        // Dealer gets one card face up, one face down (hole card)
        this.cpu.addCard(this.deck.deal());
        this.cpu.addCard(this.deck.deal());
        this.dealerHoleCardRevealed = false;
    }

    hit(player) {
        if (this.gameOver || player.stood) return;
        player.addCard(this.deck.deal());
        if (player.isBust()) {
            player.stood = true;
            this.gameOver = true;
            this.determineWinner();
            this.updateUI();
            return; // Exit early, don't continue with CPU turn
        }
        this.updateUI();
        // Only trigger CPU play if player hit and CPU hasn't played yet
        if (player === this.player && !this.cpu.stood && !this.dealerHoleCardRevealed) {
            setTimeout(() => this.cpuPlay(), 1000); // Delay for CPU turn
        }
        // If dealer is hitting during their turn, don't call cpuPlay again
    }

    stand(player) {
        if (this.gameOver) return;
        player.stood = true;
        this.dealerHoleCardRevealed = true; // Reveal dealer's hole card
        this.checkGameEnd();
        this.updateUI();
        if (player === this.player && !this.cpu.stood) {
            setTimeout(() => this.cpuPlay(), 1000);
        }
    }

    cpuPlay() {
        if (this.cpu.stood || this.gameOver) return;
        this.dealerHoleCardRevealed = true; // Reveal dealer's hole card when dealer plays
        this.updateUI();
        
        // Dealer keeps hitting until 17 or bust
        const dealerPlay = () => {
            if (this.cpu.getScore() < 17 && !this.cpu.stood && !this.gameOver) {
                this.hit(this.cpu);
                setTimeout(dealerPlay, 1000); // Continue playing after hit
            } else if (!this.cpu.stood && !this.gameOver) {
                this.stand(this.cpu);
            }
        };
        
        setTimeout(dealerPlay, 1000);
    }

    doubleDown() {
        if (this.gameOver || this.player.stood || this.player.hand.length !== 2) return;
        
        // Check if player has enough money
        if (this.currentBet > this.bankroll) {
            alert('Insufficient funds to double down!');
            return;
        }
        
        // Double the bet
        this.bankroll -= this.currentBet;
        this.currentBet *= 2;
        this.updateBankrollDisplay();
        
        // Deal one more card
        this.player.addCard(this.deck.deal());
        
        // Check for bust
        if (this.player.isBust()) {
            this.player.stood = true;
            this.gameOver = true;
            this.determineWinner();
        } else {
            // Stand automatically after doubling down
            this.stand(this.player);
        }
        
        this.updateUI();
    }

    split() {
        // For now, just show that splitting is not implemented
        alert('Splitting pairs is not yet implemented in this version.');
    }

    checkGameEnd() {
        if (this.player.stood && this.cpu.stood) {
            this.gameOver = true;
            this.determineWinner();
        }
    }

    determineWinner() {
        const score1 = this.player.getScore();
        const score2 = this.cpu.getScore();
        let message = '';
        let payout = 0;
        if (this.player.isBust() && this.cpu.isBust()) {
            message = 'Both bust! It\'s a tie. Bet returned.';
            payout = this.currentBet;
        } else if (this.player.isBust()) {
            message = 'You bust! Professor Weltman wins. You lose $' + this.currentBet + '.';
        } else if (this.cpu.isBust()) {
            message = 'Professor Weltman busts! You win $' + this.currentBet + '.';
            payout = this.currentBet * 2;
        } else if (this.player.isBlackjack() && this.cpu.isBlackjack()) {
            message = 'Both have 21! It\'s a tie. Bet returned.';
            payout = this.currentBet;
        } else if (this.player.isBlackjack()) {
            message = '21! You win $' + (this.currentBet * 1.5) + '.';
            payout = this.currentBet + (this.currentBet * 0.5); // 3:2 payout
        } else if (this.cpu.isBlackjack()) {
            message = 'Professor Weltman has 21! You lose $' + this.currentBet + '.';
        } else if (score1 > score2) {
            message = 'You win $' + this.currentBet + '!';
            payout = this.currentBet * 2;
        } else if (score2 > score1) {
            message = 'CPU wins! You lose $' + this.currentBet + '.';
        } else {
            message = 'It\'s a tie! Bet returned.';
            payout = this.currentBet;
        }
        this.bankroll += payout;
        this.updateBankrollDisplay();
        document.getElementById('message').textContent = message;
        
        // Decide post-hand learning popup by explicit outcome flags.
        const isLoss = (this.player.isBust() && !this.cpu.isBust()) ||
                       (!this.player.isBust() && !this.cpu.isBust() && score2 > score1) ||
                       (this.cpu.isBlackjack() && !this.player.isBlackjack());
        const isWin = (!this.player.isBust() && this.cpu.isBust()) ||
                      (this.player.isBlackjack() && !this.cpu.isBlackjack()) ||
                      (!this.player.isBust() && !this.cpu.isBust() && score1 > score2);
        
        if (isLoss) {
            setTimeout(() => showConfidenceIntervalPopup(), 1500);
        }
        // Always show a win popup; if no definitions are owned, show a fallback hint.
        else if (isWin) {
            setTimeout(() => showWinLearningPopup(), 1500);
        }
    }

    updateUI() {
        this.updatePlayerUI(this.player, 'player1');
        this.updatePlayerUI(this.cpu, 'player2');
    }

    updatePlayerUI(player, id) {
        const cardsDiv = document.getElementById(id + '-cards');
        cardsDiv.innerHTML = '';
        for (let i = 0; i < player.hand.length; i++) {
            const cardDiv = document.createElement('div');
            cardDiv.className = 'card';
            
            // Handle dealer's hole card
            if (id === 'player2' && i === 1 && !this.dealerHoleCardRevealed) {
                cardDiv.textContent = '🂠'; // Hidden card symbol
                cardDiv.classList.add('hidden-card');
            } else {
                cardDiv.textContent = player.hand[i].toString();
            }
            
            cardsDiv.appendChild(cardDiv);
        }
        
        // Show dealer's score (only first card if hole card not revealed)
        if (id === 'player2' && !this.dealerHoleCardRevealed) {
            const firstCardValue = player.hand[0].getValue();
            document.getElementById(id + '-score').textContent = 'Score: ' + firstCardValue + ' + ?';
        } else {
            document.getElementById(id + '-score').textContent = 'Score: ' + player.getScore();
        }
    }

    enableButtons() {
        const hit1 = document.getElementById('hit1');
        const stand1 = document.getElementById('stand1');
        const doubleDownBtn = document.getElementById('double-down');
        const splitBtn = document.getElementById('split');
        
        hit1.disabled = this.gameOver || this.player.stood;
        stand1.disabled = this.gameOver || this.player.stood;
        
        // Double down only available on first two cards
        doubleDownBtn.disabled = this.gameOver || this.player.stood || this.player.hand.length !== 2 || this.currentBet > this.bankroll;
        
        // Split only available with pairs on first two cards
        const canSplit = this.player.hand.length === 2 && 
                        this.player.hand[0].value === this.player.hand[1].value;
        splitBtn.disabled = this.gameOver || this.player.stood || !canSplit;
    }

    updateBetButtons() {
        const customInput = document.getElementById('custom-bet');
        customInput.max = this.bankroll;
        customInput.value = '';
    }
}

let totalFund = 100000;
let purchasedDefinitions = []; // Persists during session, resets on refresh
let musicEnabled = true;
let menuMusic = null;
let gameMusic = null;
const excelDownloadCandidates = ['BSTATClassRecordingsSP26.xlsx'];
const confidenceIntervalProblems = [
    {
        problem: 'Develop a 95% confidence interval to estimate the proportion of adults that contacted their physician in response to a TV ad they saw.',
        data: [
            'Total responses: 693',
            '"Yes" responses: 104',
            '"No" responses: 589'
        ],
        answerHtml: `
            <p><strong>Solution:</strong></p>
            <p>Sample proportion: p̂ = 104/693 ≈ 0.1501</p>
            <p>Standard Error: SE = √[p̂(1-p̂)/n] ≈ 0.0136</p>
            <p>Margin of Error (z* = 1.96): ME ≈ 0.0266</p>
            <p><strong>95% Confidence Interval:</strong></p>
            <p style="font-size: 18px; color: #2196F3;"><strong>(0.1235, 0.1767) or (12.35%, 17.67%)</strong></p>
            <p>We are 95% confident that the true proportion of adults who contacted their physician in response to a TV ad is between 12.35% and 17.67%.</p>
        `
    },
    {
        problem: '900 golfers were surveyed and were asked if they were satisfied with their tee time. 396 said yes, 504 said no. Based on the sample data, develop a 95% CI estimate interval for p, the true proportion of all golfers that are satisfied with their tee times.',
        data: [
            'Total golfers surveyed: 900',
            '"Yes" responses: 396',
            '"No" responses: 504'
        ],
        answerHtml: `
            <p><strong>Solution:</strong></p>
            <p>Sample proportion: p̂ = 396/900 = 0.44</p>
            <p>Standard Error: SE = √[p̂(1-p̂)/n] = √[(0.44)(0.56)/900] ≈ 0.0165</p>
            <p>Margin of Error (z* = 1.96): ME ≈ 0.0324</p>
            <p><strong>95% Confidence Interval:</strong></p>
            <p style="font-size: 18px; color: #2196F3;"><strong>(0.4076, 0.4724) or (40.76%, 47.24%)</strong></p>
            <p>We are 95% confident that the true proportion of all golfers who are satisfied with their tee times is between 40.76% and 47.24%.</p>
        `
    },
    {
        problem: 'A survey of 650 restaurant customers found that 468 said they were satisfied with their dining experience. Construct a 90% confidence interval for the true proportion of all customers who are satisfied.',
        data: [
            'Total customers surveyed: 650',
            '"Satisfied" responses: 468',
            '"Not satisfied" responses: 182'
        ],
        answerHtml: `
            <p><strong>Solution:</strong></p>
            <p>Sample proportion: p̂ = 468/650 = 0.72</p>
            <p>Standard Error: SE = √[p̂(1-p̂)/n] = √[(0.72)(0.28)/650] ≈ 0.0176</p>
            <p>Margin of Error (z* = 1.645 for 90% CI): ME ≈ 0.0290</p>
            <p><strong>90% Confidence Interval:</strong></p>
            <p style="font-size: 18px; color: #2196F3;"><strong>(0.6910, 0.7490) or (69.10%, 74.90%)</strong></p>
            <p>We are 90% confident that the true proportion of all customers who are satisfied is between 69.10% and 74.90%.</p>
        `
    },
    {
        problem: 'In a study of 1,050 online shoppers, 840 said they prefer free shipping over faster delivery. Compute a 75% confidence interval for the proportion of all online shoppers who prefer free shipping.',
        data: [
            'Total online shoppers surveyed: 1,050',
            '"Prefer free shipping" responses: 840',
            '"Prefer faster delivery" responses: 210'
        ],
        answerHtml: `
            <p><strong>Solution:</strong></p>
            <p>Sample proportion: p̂ = 840/1050 = 0.80</p>
            <p>Standard Error: SE = √[p̂(1-p̂)/n] = √[(0.80)(0.20)/1050] ≈ 0.0123</p>
            <p>Margin of Error (z* = 1.150 for 75% CI): ME ≈ 0.0142</p>
            <p><strong>75% Confidence Interval:</strong></p>
            <p style="font-size: 18px; color: #2196F3;"><strong>(0.7858, 0.8142) or (78.58%, 81.42%)</strong></p>
            <p>We are 75% confident that the true proportion of all online shoppers who prefer free shipping is between 78.58% and 81.42%.</p>
        `
    }
];

function initializeMusic() {
    menuMusic = document.getElementById('menu-music');
    gameMusic = document.getElementById('game-music');
    menuMusic.volume = 0.3;
    gameMusic.volume = 0.3;
    playMenuMusic();
}

function playMenuMusic() {
    if (musicEnabled) {
        gameMusic.pause();
        gameMusic.currentTime = 0;
        menuMusic.play().catch(e => console.log('Audio play prevented:', e));
    }
}

function playGameMusic() {
    if (musicEnabled) {
        menuMusic.pause();
        menuMusic.currentTime = 0;
        gameMusic.play().catch(e => console.log('Audio play prevented:', e));
    }
}

function stopAllMusic() {
    menuMusic.pause();
    gameMusic.pause();
    menuMusic.currentTime = 0;
    gameMusic.currentTime = 0;
}

function toggleMusic() {
    musicEnabled = !musicEnabled;
    const btn = document.getElementById('music-toggle');
    if (musicEnabled) {
        btn.textContent = '🔊 Music';
        playMenuMusic();
    } else {
        btn.textContent = '🔇 Music OFF';
        stopAllMusic();
    }
}

function updateFundDisplay() {
    document.getElementById('fund-display').textContent = 'Your current fund: $' + totalFund;
    document.getElementById('stake-input').max = totalFund;
}

function updateShopFundDisplay() {
    document.getElementById('shop-fund-display').textContent = 'Your current fund: $' + totalFund;
}

function updateBuyButtons() {
    document.querySelectorAll('.buy-btn').forEach(btn => {
        const item = btn.dataset.item;
        const cost = parseInt(btn.dataset.cost);
        const definitionEl = document.getElementById(item + '-definition');
        
        if (purchasedDefinitions.includes(item)) {
            btn.disabled = true;
            btn.textContent = 'Owned';
            if (definitionEl) {
                definitionEl.style.display = 'block';
            }
        } else {
            btn.disabled = cost > totalFund;
            btn.textContent = 'Buy';
            if (definitionEl) {
                definitionEl.style.display = 'none';
            }
        }
    });
}

function buyDefinition(item, cost) {
    if (cost > totalFund) {
        alert('Insufficient funds!');
        return;
    }
    
    totalFund -= cost;
    updateFundDisplay();
    updateShopFundDisplay();
    updateBuyButtons();
    
    // Store purchased definitions (persists during session)
    if (!purchasedDefinitions.includes(item)) {
        purchasedDefinitions.push(item);
    }
    
    // Show the definition
    const definitionEl = document.getElementById(item + '-definition');
    if (definitionEl) {
        definitionEl.style.display = 'block';
    }
    
    alert('Successfully purchased: ' + item.replace('-', ' ').toUpperCase() + '! You can now see the definition.');
}

function hasPurchasedDefinitions() {
    return purchasedDefinitions.length > 0;
}

function getRandomPurchasedDefinition() {
    if (purchasedDefinitions.length === 0) return null;
    
    const randomIndex = Math.floor(Math.random() * purchasedDefinitions.length);
    return purchasedDefinitions[randomIndex];
}

function showStudyPopup() {
    const definition = getRandomPurchasedDefinition();
    if (!definition) return;
    
    // Set the popup content based on the definition
    const titleEl = document.getElementById('popup-definition-title');
    const textEl = document.getElementById('popup-definition-text');
    
    if (definition === 'standard-error') {
        titleEl.textContent = 'Standard Error';
        textEl.innerHTML = '<strong>Definition:</strong> the variability in sample means';
    } else if (definition === 'constant-t-excel-formula') {
        titleEl.textContent = 'Constant T Excel Formula';
        textEl.innerHTML = '<strong>Definition:</strong> =T.INV.2T(area in both tails, df)';
    } else if (definition === 'constant-z-excel-formula') {
        titleEl.textContent = 'Constant Z Excel Formula';
        textEl.innerHTML = '<strong>Definition:</strong> =NORM.S.INV(single tail area)';
    } else if (definition === 'the-goal-of-confidence-intervals') {
        titleEl.textContent = 'The Goal of Confidence Intervals';
        textEl.innerHTML = '<strong>Definition:</strong> to capture the true population value. A range that likely contains the truth';
    }
    
    // Show the popup
    document.getElementById('definition-popup').style.display = 'flex';
}

function showWinLearningPopup() {
    if (hasPurchasedDefinitions()) {
        showStudyPopup();
        return;
    }

    const titleEl = document.getElementById('popup-definition-title');
    const textEl = document.getElementById('popup-definition-text');
    titleEl.textContent = 'Great Win!';
    textEl.innerHTML = '<strong>Tip:</strong> Visit the shop to buy definitions, then each win will show a random stats concept.';
    document.getElementById('definition-popup').style.display = 'flex';
}

function showConfidenceIntervalPopup() {
    const randomIndex = Math.floor(Math.random() * confidenceIntervalProblems.length);
    const selectedProblem = confidenceIntervalProblems[randomIndex];

    const problemTextEl = document.getElementById('ci-problem-text');
    const dataListEl = document.getElementById('ci-data-list');
    const answerContentEl = document.getElementById('ci-answer-content');

    problemTextEl.innerHTML = '<strong>Problem:</strong> ' + selectedProblem.problem;
    dataListEl.innerHTML = selectedProblem.data.map(item => '<li>' + item + '</li>').join('');
    answerContentEl.innerHTML = selectedProblem.answerHtml;

    document.getElementById('confidence-interval-popup').style.display = 'flex';
    // Reset answer visibility
    document.getElementById('ci-answer').style.display = 'none';
    document.getElementById('reveal-answer-btn').textContent = 'Reveal Answer';
}

function toggleCIAnswer() {
    const answerDiv = document.getElementById('ci-answer');
    const btn = document.getElementById('reveal-answer-btn');
    if (answerDiv.style.display === 'none') {
        answerDiv.style.display = 'block';
        btn.textContent = 'Hide Answer';
    } else {
        answerDiv.style.display = 'none';
        btn.textContent = 'Reveal Answer';
    }
}

function updateExcelDownloadState() {
    const excelBtn = document.getElementById('download-excel');
    const excelNote = document.getElementById('excel-download-note');
    const hasWorkbook = excelDownloadCandidates.length > 0;

    excelBtn.disabled = !hasWorkbook;
    excelNote.textContent = hasWorkbook
        ? 'Workbook ready. Click the button to download it.'
        : 'Add your Excel file to this folder to enable the workbook download.';
}

function downloadProvidedExcel() {
    if (excelDownloadCandidates.length === 0) {
        alert('No Excel file was found in the blackjack folder yet. Add the workbook there and I can wire it directly.');
        return;
    }

    const workbookPath = excelDownloadCandidates[0];
    const link = document.createElement('a');
    link.href = workbookPath;
    link.download = workbookPath.split('/').pop();
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

updateFundDisplay();

let game = new Game();

document.getElementById('begin').addEventListener('click', () => {
    const stake = parseInt(document.getElementById('stake-input').value);
    if (stake < 1 || stake > totalFund) {
        alert('Please enter a valid stake between 1 and ' + totalFund + '.');
        return;
    }
    totalFund -= stake;
    updateFundDisplay();
    game.setBankroll(stake);
    document.getElementById('menu').style.display = 'none';
    document.getElementById('game').style.display = 'block';
    playGameMusic();
    game.init();
});

document.getElementById('place-custom-bet').addEventListener('click', () => {
    const customInput = document.getElementById('custom-bet');
    const amount = parseInt(customInput.value);
    if (isNaN(amount) || amount < 1 || amount > game.bankroll) {
        alert('Please enter a valid bet amount between 1 and ' + game.bankroll + '.');
        return;
    }
    game.placeBet(amount);
});

document.getElementById('hit1').addEventListener('click', () => game.hit(game.player));
document.getElementById('stand1').addEventListener('click', () => game.stand(game.player));
document.getElementById('double-down').addEventListener('click', () => game.doubleDown());
document.getElementById('split').addEventListener('click', () => game.split());
document.getElementById('back-to-menu').addEventListener('click', () => {
    totalFund += game.bankroll;
    updateFundDisplay();
    document.getElementById('game').style.display = 'none';
    document.getElementById('menu').style.display = 'block';
    playMenuMusic();
    game = new Game(); // Reset everything
});

document.getElementById('shop-btn').addEventListener('click', () => {
    document.getElementById('menu').style.display = 'none';
    document.getElementById('shop').style.display = 'block';
    updateShopFundDisplay();
    updateBuyButtons();
});

document.getElementById('back-to-menu-from-shop').addEventListener('click', () => {
    document.getElementById('shop').style.display = 'none';
    document.getElementById('menu').style.display = 'block';
});

document.getElementById('help-btn').addEventListener('click', () => {
    document.getElementById('menu').style.display = 'none';
    document.getElementById('help').style.display = 'block';
});

document.getElementById('back-to-menu-from-help').addEventListener('click', () => {
    document.getElementById('help').style.display = 'none';
    document.getElementById('menu').style.display = 'block';
});

document.getElementById('download-guide').addEventListener('click', () => {
    const guideContent = `STUDENT VS PROFESSOR WELTMAN - GAME GUIDE

=== HOW TO PLAY ===

1. START THE GAME
   - Enter your stake amount (how much of your $100,000 fund to bring to the table)
   - Click "Begin" to start playing against Professor Weltman

2. PLACE YOUR BET
   - Enter a bet amount between 1 and your bankroll
   - Click "Place Bet" to start a hand

3. CARD RULES
   - You and Professor Weltman each get 2 cards face-up (dealer shows 1 face-down)
   - Goal: Get closer to 21 than the dealer without going over
   - Face cards (J, Q, K) = 10 points
   - Number cards = face value
   - Going over 21 = BUST (you lose automatically)

4. YOUR ACTIONS
   - HIT: Take another card
   - STAND: Stop taking cards (dealer then plays)
   - DOUBLE DOWN: Double your bet and take exactly one more card
   - SPLIT: (Coming soon) Split pairs into two hands

5. WINNING & PAYOUTS
   - Natural 21 (2 cards): Win 1.5x your bet
   - Regular 21 (3+ cards): Win 1x your bet
   - Beat professor without busting: Win 1x your bet
   - Both bust: Bet returned
   - Dealer wins: Lose your bet
   - Tie: Bet returned

=== DEFINITIONS SHOP ===

Visit the Shop to purchase statistical definitions. Cost is $500 each.
Once purchased, you'll see a random definition each time you WIN a hand!

Available definitions:
- Standard Error
- Constant T Excel Formula
- Constant Z Excel Formula
- The Goal of Confidence Intervals

=== LOSING & LEARNING ===

When you LOSE a hand, you'll get a Confidence Interval problem to solve.
Click "Reveal Answer" to see the solution - try solving it yourself first!

Problems included:
- TV ad physician contact survey (95% CI)
- Golf tee time satisfaction (95% CI)
- Restaurant dining satisfaction (90% CI)
- Online shopping preferences (75% CI)

=== GAME MENU ===

- Begin: Start a new game
- Shop: Purchase definitions
- Music: Toggle background music on/off
- Help: View this guide
- Back to Menu: Return to main menu from game

=== TIPS ===

1. Manage your bankroll - don't bet your entire fund at once
2. Learn the confidence interval problems - they're real statistics!
3. Purchase all definitions to improve your study materials
4. The dealer must hit on 16 or lower, stand on 17 or higher (standard rules)

=== RULES SUMMARY ===

- Blackjack (21 on first 2 cards): Pays 3:2
- Regular 21: Pays 1:1
- Dealer shows one card until you stand
- Dealer hits on 16 or less
- Dealer stands on 17 or more
- You win if you're closer to 21 than the dealer (without busting)

Good luck! Remember: this is both a game AND a learning tool!`;

    const blob = new Blob([guideContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Student_vs_Professor_Weltman_Guide.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});

document.getElementById('download-excel').addEventListener('click', () => {
    downloadProvidedExcel();
});

document.querySelectorAll('.buy-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const item = e.target.dataset.item;
        const cost = parseInt(e.target.dataset.cost);
        buyDefinition(item, cost);
    });
});

document.getElementById('close-popup').addEventListener('click', () => {
    document.getElementById('definition-popup').style.display = 'none';
});

document.getElementById('reveal-answer-btn').addEventListener('click', () => {
    toggleCIAnswer();
});

document.getElementById('close-ci-popup').addEventListener('click', () => {
    document.getElementById('confidence-interval-popup').style.display = 'none';
});

document.getElementById('music-toggle').addEventListener('click', () => {
    toggleMusic();
});

// Initialize music on page load
window.addEventListener('DOMContentLoaded', () => {
    initializeMusic();
    updateExcelDownloadState();
});