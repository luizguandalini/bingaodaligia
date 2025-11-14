import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <div className="container">
        <header className="pokemon-header fade-in">
          <div className="pokeball bounce"></div>
          <h1>BINGO LUGIA</h1>
          <p className="subtitle">Escolha seu modo de jogo!</p>
        </header>

        <div className="menu-grid fade-in">
          <div className="menu-card" onClick={() => navigate('/single-player')}>
            <div className="menu-card-icon">🎮</div>
            <h2>Jogar Solo</h2>
            <p>Jogue sozinho sem necessidade de conexão</p>
            <button className="pokemon-button yellow">Jogar</button>
          </div>

          <div className="menu-card" onClick={() => navigate('/multiplayer')}>
            <div className="menu-card-icon">🌐</div>
            <h2>Multiplayer</h2>
            <p>Jogue online com outros jogadores</p>
            <button className="pokemon-button red">Entrar</button>
          </div>

          <div className="menu-card" onClick={() => navigate('/themes')}>
            <div className="menu-card-icon">🎨</div>
            <h2>Gerenciar Temas</h2>
            <p>Crie e gerencie temas personalizados</p>
            <button className="pokemon-button blue">Gerenciar</button>
          </div>
        </div>

        <footer className="home-footer">
          <p>🎮 Desenvolvido com React, Node.js e PostgreSQL</p>
          <p>Tema inspirado em Pokémon</p>
        </footer>
      </div>
    </div>
  );
};

export default Home;
