import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRooms, createRoom, getThemes } from '../services/api';
import { toast } from 'react-toastify';
import './Multiplayer.css';

const Multiplayer = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [themes, setThemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(10);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Atualizar a cada 5 segundos
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [roomsRes, themesRes] = await Promise.all([
        getRooms(),
        getThemes()
      ]);
      setRooms(roomsRes.data);
      setThemes(themesRes.data);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar salas');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async () => {
    if (!selectedTheme) {
      toast.warning('Selecione um tema');
      return;
    }

    try {
      const response = await createRoom({
        theme_id: selectedTheme,
        max_players: maxPlayers
      });

      toast.success('Sala criada com sucesso!');
      navigate(`/room/${response.data.id}`);
    } catch (error) {
      console.error('Erro ao criar sala:', error);
      toast.error('Erro ao criar sala');
    }
  };

  const handleJoinRoom = (roomId) => {
    navigate(`/room/${roomId}`);
  };

  return (
    <div className="multiplayer-page">
      <div className="container">
        <header className="pokemon-header">
          <h1>🌐 Multiplayer</h1>
          <button className="back-button" onClick={() => navigate('/')}>
            ← Voltar
          </button>
        </header>

        <div className="multiplayer-actions">
          <button
            className="pokemon-button yellow"
            onClick={() => setShowCreateModal(true)}
          >
            ➕ Criar Nova Sala
          </button>
          <button
            className="pokemon-button blue"
            onClick={loadData}
          >
            🔄 Atualizar
          </button>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Carregando salas...</p>
          </div>
        ) : (
          <div className="rooms-container">
            <h2>Salas Disponíveis ({rooms.length})</h2>
            {rooms.length === 0 ? (
              <div className="empty-state pokemon-card">
                <p>Nenhuma sala disponível no momento.</p>
                <p>Crie uma nova sala para começar!</p>
              </div>
            ) : (
              <div className="rooms-grid">
                {rooms.map(room => (
                  <div key={room.id} className="room-card pokemon-card">
                    <div className="room-header">
                      <h3>Sala {room.id}</h3>
                      <span className={`room-status ${room.status}`}>
                        {room.status === 'waiting' ? '⏳ Aguardando' : '🎮 Em Jogo'}
                      </span>
                    </div>
                    <div className="room-info">
                      <p><strong>Tema:</strong> {room.theme_name}</p>
                      <p><strong>Jogadores:</strong> {room.players_count} / {room.max_players}</p>
                    </div>
                    <button
                      className="pokemon-button blue"
                      onClick={() => handleJoinRoom(room.id)}
                      disabled={room.status === 'playing' || room.players_count >= room.max_players}
                    >
                      {room.status === 'playing' ? '🔒 Em Jogo' :
                       room.players_count >= room.max_players ? '🚫 Cheia' :
                       '🚪 Entrar'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {showCreateModal && (
          <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
            <div className="modal-content pokemon-card" onClick={e => e.stopPropagation()}>
              <h2>Criar Nova Sala</h2>

              <div className="form-group">
                <label>Tema:</label>
                <select
                  value={selectedTheme}
                  onChange={e => setSelectedTheme(e.target.value)}
                  className="form-input"
                >
                  <option value="">Selecione um tema</option>
                  {themes.map(theme => (
                    <option key={theme.id} value={theme.id}>
                      {theme.name} ({theme.items_count} itens)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Máximo de Jogadores:</label>
                <input
                  type="number"
                  min="2"
                  max="50"
                  value={maxPlayers}
                  onChange={e => setMaxPlayers(parseInt(e.target.value))}
                  className="form-input"
                />
              </div>

              <div className="modal-actions">
                <button
                  className="pokemon-button yellow"
                  onClick={handleCreateRoom}
                >
                  Criar Sala
                </button>
                <button
                  className="pokemon-button"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Multiplayer;
