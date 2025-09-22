// Blackjack in the browser — JS port of your Python logic
// Rules: Use a simplified deck: [11,2..10,10,10,10] (11 = Ace).
// Dealer hits until total >= 17. One round per "New Game".
// UI: Hit / Stand, display hands and status.

const cards = [11, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10];

const blackjackLogo = String.raw`
  ____  _            _            _    
 |  _ \| |          | |          | |   
 | |_) | | __ _  ___| | _____  __| | __
 |  _ <| |/ _\` |/ __| |/ / _ \/ _\` |/ /
 | |_) | | (_| | (__|   <  __/ (_|   < 
 |____/|_|\__,_|\___|_|\_\___|\__,_|\_\
                                       
              ♠️ ♥️ BLACKJACK ♦️ ♣️
           Try to hit 21 without busting!
`;

const els = {
  banner: document.getElementById("banner"),
  yourCards: document.getElementById("your-cards"),
  compCards: document.getElementById("comp-cards"),
  yourScore: document.getElementById("your-score"),
  compScore: document.getElementById("comp-score"),
  yourWins: document.getElementById("your-wins"),
  compWins: document.getElementById("comp-wins"),
  status: document.getElementById("status"),
  btnNew: document.getElementById("new-game"),
  btnHit: document.getElementById("hit"),
  btnStand: document.getElementById("stand"),
};

let yourHand = [];
let compHand = [];
let roundOver = false;
let playerWins = 0;
let computerWins = 0;

// Helpers
const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];

function calcScore(hand) {
  // Sum with Ace as 11; then reduce Aces to 1 if bust
  let total = hand.reduce((s, c) => s + c, 0);
  let aces = hand.filter((c) => c === 11).length;
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return total;
}

function renderHand(container, hand) {
  container.innerHTML = "";
  hand.forEach((v) => {
    const card = document.createElement("div");
    card.className = "card";
    card.textContent = v === 11 ? "A" : v;
    container.appendChild(card);
  });
}

function updateScores(showDealer = false) {
  const y = calcScore(yourHand);
  els.yourScore.textContent = y;

  if (showDealer) {
    const c = calcScore(compHand);
    els.compScore.textContent = c;
  } else {
    // Hide actual dealer score initially (show first card only like Python text)
    const first = compHand.length ? compHand[0] : "?";
    els.compScore.textContent = first === 11 ? "A" : first;
  }
}

function setStatus(msg, type = "") {
  els.status.className = `status ${type}`.trim();
  els.status.textContent = msg;
}

function updateWinCounters() {
  els.yourWins.textContent = playerWins;
  els.compWins.textContent = computerWins;
}

function addWin(winner) {
  if (winner === 'player') {
    playerWins++;
  } else if (winner === 'computer') {
    computerWins++;
  }
  updateWinCounters();
}

function disableActions(disabled) {
  els.btnHit.disabled = disabled;
  els.btnStand.disabled = disabled;
}

function startGame() {
  roundOver = false;
  yourHand = [];
  compHand = [];
  setStatus("Game started. Good luck!");
  els.banner.textContent = blackjackLogo;

  // Deal initial cards
  yourHand.push(choice(cards));
  yourHand.push(choice(cards));
  compHand.push(choice(cards)); // one face-up card (like your Python version)

  renderHand(els.yourCards, yourHand);
  renderHand(els.compCards, compHand);
  updateScores(false);

  disableActions(false);
}

function doHit() {
  if (roundOver) return;
  yourHand.push(choice(cards));
  renderHand(els.yourCards, yourHand);
  updateScores(false);

  const y = calcScore(yourHand);
  if (y > 21) {
    endRound("You went over 21. You lose! 😭", "lose", "computer");
  } else {
    setStatus("You drew a card. Hit again or Stand?");
  }
}

function dealerPlay() {
  // Dealer draws until >= 17
  while (calcScore(compHand) < 17) {
    compHand.push(choice(cards));
  }
}

function endRound(message, type = "", winner = null) {
  roundOver = true;
  disableActions(true);
  renderHand(els.compCards, compHand);
  updateScores(true);
  setStatus(message, type);
  
  if (winner) {
    addWin(winner);
  }
}

function doStand() {
  if (roundOver) return;
  dealerPlay();

  const y = calcScore(yourHand);
  const c = calcScore(compHand);

  let result = "";
  let type = "";
  let winner = null;

  if (c > 21) {
    result = "Computer went over 21. You win! 🎉";
    type = "win";
    winner = "player";
  } else if (y > c) {
    result = "You win! 🥳";
    type = "win";
    winner = "player";
  } else if (y < c) {
    result = "You lose. 😞";
    type = "lose";
    winner = "computer";
  } else {
    result = "It's a draw! 🤝";
    type = "draw";
    winner = null; // No winner in a draw
  }
  endRound(result, type, winner);
}

// Wire up events
els.btnNew.addEventListener("click", () => {
  disableActions(true);
  startGame();
});

els.btnHit.addEventListener("click", doHit);
els.btnStand.addEventListener("click", doStand);

// Initial banner
els.banner.textContent = blackjackLogo;
setStatus("Click \"New Game\" to begin.");
