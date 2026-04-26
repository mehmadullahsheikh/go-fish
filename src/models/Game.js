// Card Model
export class Card {
  constructor(rank, suit) {
    this.rank = rank;
    this.suit = suit;
  }
}

// Deck
export class Deck {
  constructor() {
    const ranks = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
    const suits = ["H","D","C","S"];

    this.cards = [];

    for (let r of ranks) {
      for (let s of suits) {
        this.cards.push(new Card(r, s));
      }
    }
  }

  shuffle() {
    this.cards.sort(() => Math.random() - 0.5);
  }

  draw() {
    return this.cards.pop();
  }
};

// Player
export class Player {
  constructor(name) {
    this.name = name;
    this.hand = {};
    this.pairs = 0;
  }

  addCard(card) {
    if (!this.hand[card.rank]) {
      this.hand[card.rank] = [];
    }

    this.hand[card.rank].push(card);

    if (this.hand[card.rank].length === 4) {
      delete this.hand[card.rank];
      this.pairs++;
    }
  }

  giveCards(rank) {
    if (!this.hand[rank]) return [];

    const cards = this.hand[rank];
    delete this.hand[rank];
    return cards;
  }
};

// GameEngine
export class GameEngine {
  constructor() {
    this.deck = new Deck();
    this.deck.shuffle();
    this.lastMove = "";
    this.isGameOver = false;
    this.winner = null;

    this.players = [new Player("You"), new Player("AI")];
    this.turn = 0;

    this.deal();
  }

  deal() {
    for (let i = 0; i < 5; i++) {
      for (let p of this.players) {
        p.addCard(this.deck.draw());
      }
    }
  }
checkGameOver() {
  // game ends when deck empty OR any player has no cards
  const deckEmpty = this.deck.cards.length === 0;

  const playerEmpty = this.players.some(
    p => Object.keys(p.hand).length === 0
  );

  if (deckEmpty || playerEmpty) {
    this.isGameOver = true;

    const p1 = this.players[0].pairs;
    const p2 = this.players[1].pairs;

    if (p1 > p2) this.winner = "You";
    else if (p2 > p1) this.winner = "AI";
    else this.winner = "Draw";
  }
}

  playTurn(rank) {
  // USER TURN
  if (this.isGameOver) return;
  let current = this.players[this.turn];
  let opponent = this.players[(this.turn + 1) % 2];

  let received = opponent.giveCards(rank);
  this.lastMove = `You asked for ${rank}`;

  if (received.length > 0) {
    received.forEach(c => current.addCard(c));
  } else {
    if (this.deck.cards.length > 0) {
      current.addCard(this.deck.draw());
    }
  }

  // switch to AI
  this.turn = (this.turn + 1) % 2;

  // 🤖 AI TURN
  let ai = this.players[this.turn];
  let human = this.players[(this.turn + 1) % 2];

  let aiRanks = Object.keys(ai.hand);

  if (aiRanks.length === 0) return;

  let randomRank = aiRanks[Math.floor(Math.random() * aiRanks.length)];
  this.lastMove += ` | AI asked for ${randomRank}`;

  let aiReceived = human.giveCards(randomRank);

  if (aiReceived.length > 0) {
    aiReceived.forEach(c => ai.addCard(c));
  } else {
    if (this.deck.cards.length > 0) {
      ai.addCard(this.deck.draw());
    }
  }

  // switch back to user
  this.turn = (this.turn + 1) % 2;
  this.checkGameOver();
}
};