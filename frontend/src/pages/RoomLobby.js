import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRoom, getTheme } from '../services/api';
import { getSocket } from '../services/socket';
import BingoCard from '../components/BingoCard';
import { toast } from 'react-toastify';
import './RoomLobby.css';

const RoomLobby = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [theme, setTheme] = useState(null);
  const [playerName, setPlayerName] = useState('');
  const [playerId] = useState(() => `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [joined, setJoined] = useState(false);
  const [card, setCard] = useState([]);
  const [players, setPlayers] = useState([]);
  const [currentDraw, setCurrentDraw] = useState([]);
  const [currentItem, setCurrentItem] = useState(null);
  const [gameStatus, setGameStatus] = useState('waiting');
  const [winner, setWinner] = useState(null);
  const [winningPattern, setWinningPattern] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const ws = getSocket();
    setSocket(ws);

    loadRoomData();

    return () => {
      if (ws && joined) {
        ws.emit('leave_room', { roomId, playerId });
      }
    };
    // eslint-disable-next-line
  }, []);

  const loadRoomData = async () => {
    try {
      const response = await getRoom(roomId);
      setRoom(response.data);
      setPlayers(response.data.players || []);
      setGameStatus(response.data.status);

      const themeResponse = await getTheme(response.data.theme_id);
      setTheme(themeResponse.data);
    } catch (error) {
      console.error('Erro ao carregar sala:', error);
      toast.error('Sala não encontrada');
      navigate('/multiplayer');
    }
  };

  const setupSocketListeners = useCallback(() => {
    if (!socket) return;

    socket.on('joined_room', (data) => {
      setCard(data.card);
      setCurrentDraw(data.currentDraw || []);
      setGameStatus(data.status);
      setPlayers(data.players);
      setJoined(true);
      toast.success('Você entrou na sala!');
    });

    socket.on('player_joined', (data) => {
      toast.info(`${data.playerName} entrou na sala`);
      setPlayers(prev => [...prev, { player_id: data.playerId, player_name: data.playerName }]);
    });

    socket.on('player_left', (data) => {
      setPlayers(prev => prev.filter(p => p.player_id !== data.playerId));
    });

    socket.on('game_started', () => {
      setGameStatus('playing');
      toast.info('🎮 O jogo começou!');
    });

    socket.on('item_drawn', (data) => {
      setCurrentItem(data.item);
      setCurrentDraw(prev => [...prev, data.item]);
      toast.info(`Sorteado: ${data.item.name || data.item.image_url}`);
    });

    socket.on('bingo', (data) => {
      setWinner(data.winnerName);
      setGameStatus('finished');

      if (data.winnerId === playerId) {
        toast.success('🎉 VOCÊ VENCEU! BINGO!');
      } else {
        toast.info(`🏆 ${data.winnerName} fez BINGO!`);
      }
    });

    socket.on('game_ended', () => {
      setGameStatus('finished');
      toast.info('Jogo finalizado');
    });

    socket.on('error', (data) => {
      toast.error(data.message);
    });
  }, [socket, playerId]);

  useEffect(() => {
    setupSocketListeners();
  }, [setupSocketListeners]);

  const handleJoinRoom = () => {
    if (!playerName.trim()) {
      toast.warning('Digite seu nome');
      return;
    }

    socket.emit('join_room', {
      roomId,
      playerName: playerName.trim(),
      playerId
    });
  };

  const handleStartGame = () => {
    socket.emit('start_game', { roomId });
  };

  const handleMarkCell = (index) => {
    if (gameStatus !== 'playing' || card[index].isFree || card[index].marked) return;

    const cellValue = card[index].value;
    const isDrawn = currentDraw.some(item =>
      (typeof item === 'object' && item.id === cellValue.id) ||
      item === cellValue
    );

    if (isDrawn) {
      const newCard = [...card];
      newCard[index].marked = true;
      setCard(newCard);

      socket.emit('mark_position', {
        roomId,
        playerId,
        position: index
      });
    } else {
      toast.warning('Este item ainda não foi sorteado!');
    }
  };

  const handleLeaveRoom = () => {
    if (socket) {
      socket.emit('leave_room', { roomId, playerId });
    }
    navigate('/multiplayer');
  };

  if (!room || !theme) {
    return (
      <div className="room-lobby-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Carregando sala...</p>
        </div>
      </div>
    );
  }

  if (!joined) {
    return (
      <div className="room-lobby-page">
        <div className="container">
          <div className="join-modal pokemon-card">
            <h2>Entrar na Sala {roomId}</h2>
            <p><strong>Tema:</strong> {theme.name}</p>
            <div className="form-group">
              <label>Seu Nome:</label>
              <input
                type="text"
                className="form-input"
                value={playerName}
                onChange={e => setPlayerName(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleJoinRoom()}
                placeholder="Digite seu nome"
                autoFocus
                maxLength={30}
              />
            </div>
            <div className="modal-actions">
              <button className="pokemon-button yellow" onClick={handleJoinRoom}>
                Entrar
              </button>
              <button className="pokemon-button" onClick={() => navigate('/multiplayer')}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="room-lobby-page">
      <div className="container">
        <header className="pokemon-header">
          <h1>🎮 Sala {roomId}</h1>
          <p className="subtitle">{theme.name}</p>
        </header>

        {winner && (
          <div className="bingo-announcement fade-in">
            <h2 className="bounce">🎉 {winner} FEZ BINGO! 🎉</h2>
          </div>
        )}

        <div className="room-layout">
          <div className="room-sidebar pokemon-card">
            <h3>Jogadores ({players.length})</h3>
            <div className="players-list">
              {players.map((player, index) => (
                <div key={index} className="player-item">
                  <span className="player-icon">👤</span>
                  <span className="player-name">{player.player_name}</span>
                  {player.player_id === playerId && <span className="you-badge">Você</span>}
                </div>
              ))}
            </div>

            <div className="game-info">
              <h4>Status</h4>
              <p className={`status-badge ${gameStatus}`}>
                {gameStatus === 'waiting' && '⏳ Aguardando'}
                {gameStatus === 'playing' && '🎮 Jogando'}
                {gameStatus === 'finished' && '🏁 Finalizado'}
              </p>
            </div>

            {currentItem && (
              <div className="current-draw-box">
                <h4>Último Sorteio</h4>
                <div className="current-item">
                  {typeof currentItem.image_url === 'string' && currentItem.image_url.startsWith('http') ? (
                    <img src={currentItem.image_url} alt={currentItem.name} />
                  ) : (
                    <span>{currentItem.image_url || currentItem.name}</span>
                  )}
                </div>
              </div>
            )}

            <div className="room-controls">
              {gameStatus === 'waiting' && players.length >= 2 && (
                <button className="pokemon-button yellow" onClick={handleStartGame}>
                  ▶️ Iniciar Jogo
                </button>
              )}
              <button className="pokemon-button red" onClick={handleLeaveRoom}>
                🚪 Sair da Sala
              </button>
            </div>

            <div className="drawn-items-box">
              <h4>Itens Sorteados ({currentDraw.length})</h4>
              <div className="drawn-items-grid">
                {currentDraw.map((item, index) => (
                  <div key={index} className="drawn-item-mini">
                    {typeof item.image_url === 'string' && item.image_url.startsWith('http') ? (
                      <img src={item.image_url} alt={item.name} />
                    ) : (
                      <span>{item.image_url || item.name}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="room-main">
            {card.length > 0 && (
              <BingoCard
                card={card}
                onCellClick={handleMarkCell}
                markerImage={theme.marker_image}
                winningPattern={winningPattern}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomLobby;
