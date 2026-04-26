import { useState, useEffect } from "react";
import "./App.css";
import { GameEngine } from "./models/Game";

const suitSymbol = {
  H: "♥",
  D: "♦",
  C: "♣",
  S: "♠"
};
function playSound(sound) {
  sound.currentTime = 0; // reset sound
  sound.play();
}

const sounds = {
  click: new Audio("/sounds/click.mp3"),
  fish: new Audio("/sounds/fish.mp3"),
  success: new Audio("/sounds/success.mp3"),
  win: new Audio("/sounds/win.mp3")
};

function App() {
  const [game, setGame] = useState(new GameEngine());
  const [visibleCards, setVisibleCards] = useState(0);

  // ✅ FIX: inside component
  const playerCards = Object.values(game.players[0].hand).flat();

  // ✅ FIX: inside component
  useEffect(() => {
  if (!game.lastMove) return;

  if (game.lastMove.includes("Go Fish")) {
    playSound(sounds.fish);
  }

  if (game.lastMove.includes("pair")) {
    playSound(sounds.success);
  }

  if (game.isGameOver) {
   playSound(sounds.win);
  }

}, [game.lastMove, game.isGameOver]);
 useEffect(() => {
  const cards = Object.values(game.players[0].hand).flat();

  setVisibleCards(0);

  let interval = setInterval(() => {
    setVisibleCards(prev => {
      if (prev >= cards.length) {
        clearInterval(interval);
        return prev;
      }
      return prev + 1;
    });
  }, 200);

  return () => clearInterval(interval);
}, [game]);
const makeMove = (rank) => {
  playSound(sounds.click); // 🔊 click sound

  game.playTurn(rank);

  setGame(Object.assign(
    Object.create(Object.getPrototypeOf(game)),
    game
  ));
};

  const restartGame = () => {
    setGame(new GameEngine());
  };

  return (
    <div className="game-container">
      <h1>🎮 Go Fish</h1>

      {game.isGameOver && (
  <div style={{
    position: "fixed",
    top: "30%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    background: "white",
    color: "black",
    padding: "20px",
    borderRadius: "10px",
    zIndex: 1000
  }}>
    <h2>🏆 {game.winner} Wins!</h2>
    <button onClick={restartGame}>Play Again</button>
  </div>
)}

      <div className="info">{game.lastMove}</div>

      {/* 🤖 AI */}
      <h2>🤖 AI</h2>
      <div className="info">Pairs: {game.players[1].pairs}</div>

      <div className="hand">
        {Array(5).fill(0).map((_, i) => (
          <div key={i} className="card-container">
            <div className="card-inner">
              <div className="card-back">🂠</div>
            </div>
          </div>
        ))}
      </div>

      <hr />

      {/* 🧑 YOU */}
      <h2>🧑 You</h2>
      <div className="info">Pairs: {game.players[0].pairs}</div>

      <div className="hand">
        {playerCards.slice(0, visibleCards).map((card, i) => (
          <div
            key={i}
            className="card-container flipped"
            onClick={() => !game.isGameOver && makeMove(card.rank)}
          >
            <div className="card-inner">
              <div
                className={`card-front ${
                  card.suit === "H" || card.suit === "D" ? "red" : ""
                }`}
              >
                {card.rank}{suitSymbol[card.suit]}
              </div>

              <div className="card-back">🂠</div>
            </div>
          </div>
        ))}
      </div>

      <button className="button" onClick={restartGame}>
        🔄 Restart Game
      </button>
    </div>
  );
}

export default App;