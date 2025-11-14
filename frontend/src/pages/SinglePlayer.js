import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import BingoCard from '../components/BingoCard';
import './SinglePlayer.css';

const DEFAULT_EMOJIS = [
  '😀', '😎', '🎮', '🎯', '🎨', '🎭', '🎪', '🎬', '🎤', '🎧',
  '🎵', '🎸', '🎹', '🎺', '🎻', '🏀', '⚽', '🏈', '⚾', '🎾',
  '🏐', '🏓', '🏸', '🥊', '🏆', '🎲', '🎰', '🃏', '🎴', '🀄',
  '🧩', '🎁', '🎀', '🎈', '🎉', '🎊', '🎋', '🎍', '🎏', '🎐',
  '🌟', '⚡', '🔥', '💧', '🌈', '☀️', '🌙', '⭐', '💫', '✨'
];

const SinglePlayer = () => {
  const navigate = useNavigate();
  const [card, setCard] = useState([]);
  const [drawnItems, setDrawnItems] = useState([]);
  const [currentItem, setCurrentItem] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [winningPattern, setWinningPattern] = useState(null);
  const [autoDrawInterval, setAutoDrawInterval] = useState(null);

  // Gerar cartela
  const generateCard = useCallback(() => {
    const shuffled = [...DEFAULT_EMOJIS].sort(() => Math.random() - 0.5);
    const newCard = [];
    const size = 5;
    const totalCells = size * size;
    const freeCenter = Math.floor(totalCells / 2);

    for (let i = 0; i < totalCells; i++) {
      if (i === freeCenter) {
        newCard.push({ value: 'FREE', isFree: true, marked: true });
      } else {
        const itemIndex = i < freeCenter ? i : i - 1;
        newCard.push({
          value: shuffled[itemIndex],
          isFree: false,
          marked: false
        });
      }
    }

    setCard(newCard);
    setDrawnItems([]);
    setCurrentItem(null);
    setGameOver(false);
    setWinningPattern(null);
  }, []);

  useEffect(() => {
    generateCard();
  }, [generateCard]);

  // Verificar bingo
  const checkBingo = useCallback((currentCard) => {
    const size = 5;
    const matrix = [];
    const results = {
      hasBingo: false,
      patterns: []
    };

    for (let i = 0; i < size; i++) {
      matrix.push(currentCard.slice(i * size, (i + 1) * size));
    }

    // Verificar linhas
    for (let i = 0; i < size; i++) {
      if (matrix[i].every(cell => cell.marked)) {
        results.hasBingo = true;
        results.patterns.push({ type: 'horizontal', index: i });
      }
    }

    // Verificar colunas
    for (let col = 0; col < size; col++) {
      if (matrix.every(row => row[col].marked)) {
        results.hasBingo = true;
        results.patterns.push({ type: 'vertical', index: col });
      }
    }

    // Diagonal principal
    if (matrix.every((row, i) => row[i].marked)) {
      results.hasBingo = true;
      results.patterns.push({ type: 'diagonal', index: 0 });
    }

    // Diagonal secundária
    if (matrix.every((row, i) => row[size - 1 - i].marked)) {
      results.hasBingo = true;
      results.patterns.push({ type: 'diagonal', index: 1 });
    }

    return results;
  }, []);

  // Sortear item
  const drawItem = useCallback(() => {
    const availableItems = DEFAULT_EMOJIS.filter(item => !drawnItems.includes(item));

    if (availableItems.length === 0) {
      setIsPlaying(false);
      if (autoDrawInterval) clearInterval(autoDrawInterval);
      return;
    }

    const randomItem = availableItems[Math.floor(Math.random() * availableItems.length)];
    setCurrentItem(randomItem);
    setDrawnItems(prev => [...prev, randomItem]);
  }, [drawnItems, autoDrawInterval]);

  // Iniciar jogo
  const startGame = () => {
    setIsPlaying(true);
    const interval = setInterval(() => {
      drawItem();
    }, 3000);
    setAutoDrawInterval(interval);
    drawItem(); // Primeiro sorteio imediato
  };

  // Parar jogo
  const stopGame = () => {
    setIsPlaying(false);
    if (autoDrawInterval) {
      clearInterval(autoDrawInterval);
      setAutoDrawInterval(null);
    }
  };

  // Reiniciar jogo
  const restartGame = () => {
    stopGame();
    generateCard();
  };

  // Marcar célula
  const handleCellClick = (index) => {
    if (gameOver || card[index].isFree) return;

    const cellValue = card[index].value;

    if (drawnItems.includes(cellValue) && !card[index].marked) {
      const newCard = [...card];
      newCard[index].marked = true;
      setCard(newCard);

      // Verificar bingo
      const bingoResult = checkBingo(newCard);
      if (bingoResult.hasBingo) {
        setGameOver(true);
        setWinningPattern(bingoResult);
        stopGame();
      }
    }
  };

  useEffect(() => {
    return () => {
      if (autoDrawInterval) {
        clearInterval(autoDrawInterval);
      }
    };
  }, [autoDrawInterval]);

  return (
    <div className="single-player-page">
      <div className="container">
        <header className="pokemon-header">
          <h1>🎮 Modo Solo</h1>
          <button className="back-button" onClick={() => navigate('/')}>
            ← Voltar
          </button>
        </header>

        {gameOver && (
          <div className="bingo-announcement fade-in">
            <h2 className="bounce">🎉 BINGO! 🎉</h2>
            <p>Você completou: {winningPattern.patterns.length} padrão(ões)!</p>
          </div>
        )}

        <div className="game-layout">
          <div className="game-sidebar pokemon-card">
            <h3>Sorteio Atual</h3>
            <div className="current-draw">
              {currentItem ? (
                <span className="current-item pulse">{currentItem}</span>
              ) : (
                <span className="waiting">Aguardando...</span>
              )}
            </div>

            <div className="game-stats">
              <p><strong>Sorteados:</strong> {drawnItems.length} / {DEFAULT_EMOJIS.length}</p>
            </div>

            <div className="game-controls">
              {!isPlaying && !gameOver && (
                <button className="pokemon-button yellow" onClick={startGame}>
                  ▶️ Iniciar Sorteio
                </button>
              )}

              {isPlaying && (
                <button className="pokemon-button red" onClick={stopGame}>
                  ⏸️ Pausar
                </button>
              )}

              <button className="pokemon-button blue" onClick={restartGame}>
                🔄 Novo Jogo
              </button>
            </div>

            <div className="drawn-items">
              <h4>Itens Sorteados</h4>
              <div className="drawn-list">
                {drawnItems.map((item, index) => (
                  <span key={index} className="drawn-item">{item}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="game-main">
            <BingoCard
              card={card}
              onCellClick={handleCellClick}
              markerImage="⭐"
              winningPattern={winningPattern}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SinglePlayer;
