import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getThemes, deleteTheme } from '../services/api';
import { toast } from 'react-toastify';
import './ThemeManager.css';

const ThemeManager = () => {
  const navigate = useNavigate();
  const [themes, setThemes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadThemes();
  }, []);

  const loadThemes = async () => {
    try {
      const response = await getThemes();
      setThemes(response.data);
    } catch (error) {
      console.error('Erro ao carregar temas:', error);
      toast.error('Erro ao carregar temas');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTheme = async (id, name) => {
    if (!window.confirm(`Tem certeza que deseja deletar o tema "${name}"?`)) {
      return;
    }

    try {
      await deleteTheme(id);
      toast.success('Tema deletado com sucesso!');
      loadThemes();
    } catch (error) {
      console.error('Erro ao deletar tema:', error);
      toast.error('Erro ao deletar tema. Temas padrão não podem ser deletados.');
    }
  };

  return (
    <div className="theme-manager-page">
      <div className="container">
        <header className="pokemon-header">
          <h1>🎨 Gerenciar Temas</h1>
          <button className="back-button" onClick={() => navigate('/')}>
            ← Voltar
          </button>
        </header>

        <div className="theme-actions">
          <button
            className="pokemon-button yellow"
            onClick={() => navigate('/themes/create')}
          >
            ➕ Criar Novo Tema
          </button>
          <button
            className="pokemon-button blue"
            onClick={loadThemes}
          >
            🔄 Atualizar
          </button>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Carregando temas...</p>
          </div>
        ) : (
          <div className="themes-grid">
            {themes.map(theme => (
              <div key={theme.id} className="theme-card pokemon-card">
                <div className="theme-header">
                  <h3>{theme.name}</h3>
                  {theme.is_default && (
                    <span className="default-badge">Padrão</span>
                  )}
                </div>

                <div className="theme-info">
                  {theme.description && <p>{theme.description}</p>}
                  <div className="theme-stats">
                    <div className="stat">
                      <span className="stat-label">Itens:</span>
                      <span className="stat-value">{theme.items_count}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Marcador:</span>
                      <span className="stat-value marker-preview">
                        {typeof theme.marker_image === 'string' && theme.marker_image.startsWith('http') ? (
                          <img src={theme.marker_image} alt="Marker" />
                        ) : (
                          <span>{theme.marker_image}</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="theme-actions-buttons">
                  <button
                    className="pokemon-button blue"
                    onClick={() => navigate(`/single-player?theme=${theme.id}`)}
                  >
                    🎮 Jogar
                  </button>
                  {!theme.is_default && (
                    <button
                      className="pokemon-button red"
                      onClick={() => handleDeleteTheme(theme.id, theme.name)}
                    >
                      🗑️ Deletar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ThemeManager;
