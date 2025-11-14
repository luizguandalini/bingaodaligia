import React from 'react';
import './BingoCard.css';

const BingoCard = ({ card, onCellClick, markerImage = '⭐', winningPattern = null }) => {
  const size = 5;

  const isCellInWinningPattern = (index) => {
    if (!winningPattern || !winningPattern.patterns) return false;

    const row = Math.floor(index / size);
    const col = index % size;

    return winningPattern.patterns.some(pattern => {
      if (pattern.type === 'horizontal' && pattern.index === row) return true;
      if (pattern.type === 'vertical' && pattern.index === col) return true;
      if (pattern.type === 'diagonal' && pattern.index === 0 && row === col) return true;
      if (pattern.type === 'diagonal' && pattern.index === 1 && row === size - 1 - col) return true;
      return false;
    });
  };

  const renderCell = (cell, index) => {
    const isWinning = isCellInWinningPattern(index);
    const cellClasses = `bingo-cell ${cell.marked ? 'marked' : ''} ${cell.isFree ? 'free' : ''} ${isWinning ? 'winning' : ''}`;

    return (
      <div
        key={index}
        className={cellClasses}
        onClick={() => !cell.isFree && onCellClick && onCellClick(index)}
      >
        <div className="cell-content">
          {cell.isFree ? (
            <span className="free-text">FREE</span>
          ) : typeof cell.value === 'string' && cell.value.startsWith('http') ? (
            <img src={cell.value.image_url || cell.value} alt={cell.value.name || 'Item'} className="cell-image" />
          ) : (
            <span className="cell-emoji">{cell.value.image_url || cell.value}</span>
          )}
        </div>
        {cell.marked && (
          <div className="marker">
            {typeof markerImage === 'string' && markerImage.startsWith('http') ? (
              <img src={markerImage} alt="Marker" className="marker-image" />
            ) : (
              <span className="marker-emoji">{markerImage}</span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bingo-card-container">
      <div className="bingo-card">
        {card.map((cell, index) => renderCell(cell, index))}
      </div>
    </div>
  );
};

export default BingoCard;
