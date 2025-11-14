import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Home from './pages/Home';
import SinglePlayer from './pages/SinglePlayer';
import Multiplayer from './pages/Multiplayer';
import ThemeManager from './pages/ThemeManager';
import CreateTheme from './pages/CreateTheme';
import RoomLobby from './pages/RoomLobby';

import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/single-player" element={<SinglePlayer />} />
          <Route path="/multiplayer" element={<Multiplayer />} />
          <Route path="/room/:roomId" element={<RoomLobby />} />
          <Route path="/themes" element={<ThemeManager />} />
          <Route path="/themes/create" element={<CreateTheme />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
