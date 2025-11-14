-- Criação das tabelas para o Bingo Lugia

-- Tabela de Temas
CREATE TABLE IF NOT EXISTS themes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    marker_image VARCHAR(500),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Itens do Tema (imagens da cartela)
CREATE TABLE IF NOT EXISTS theme_items (
    id SERIAL PRIMARY KEY,
    theme_id INTEGER NOT NULL REFERENCES themes(id) ON DELETE CASCADE,
    image_url VARCHAR(500) NOT NULL,
    name VARCHAR(255),
    order_index INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Salas (para multiplayer)
CREATE TABLE IF NOT EXISTS rooms (
    id VARCHAR(50) PRIMARY KEY,
    theme_id INTEGER NOT NULL REFERENCES themes(id),
    max_players INTEGER DEFAULT 10,
    status VARCHAR(50) DEFAULT 'waiting', -- waiting, playing, finished
    current_draw JSONB DEFAULT '[]', -- Itens já sorteados
    winner_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    finished_at TIMESTAMP
);

-- Tabela de Jogadores em Salas
CREATE TABLE IF NOT EXISTS room_players (
    id SERIAL PRIMARY KEY,
    room_id VARCHAR(50) NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    player_id VARCHAR(100) NOT NULL,
    player_name VARCHAR(255) NOT NULL,
    card JSONB NOT NULL, -- A cartela do jogador
    marked_positions JSONB DEFAULT '[]', -- Posições marcadas
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(room_id, player_id)
);

-- Índices para melhor performance
CREATE INDEX idx_theme_items_theme_id ON theme_items(theme_id);
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_room_players_room_id ON room_players(room_id);

-- Inserir tema padrão com emojis
INSERT INTO themes (name, description, marker_image, is_default)
VALUES (
    'Emojis Clássicos',
    'Tema padrão com emojis variados',
    '⭐',
    TRUE
) ON CONFLICT (name) DO NOTHING;

-- Inserir itens do tema padrão (emojis)
INSERT INTO theme_items (theme_id, image_url, name, order_index)
SELECT
    (SELECT id FROM themes WHERE name = 'Emojis Clássicos'),
    emoji,
    emoji,
    ROW_NUMBER() OVER ()
FROM (
    VALUES
        ('😀'), ('😎'), ('🎮'), ('🎯'), ('🎨'),
        ('🎭'), ('🎪'), ('🎬'), ('🎤'), ('🎧'),
        ('🎵'), ('🎸'), ('🎹'), ('🎺'), ('🎻'),
        ('🏀'), ('⚽'), ('🏈'), ('⚾'), ('🎾'),
        ('🏐'), ('🏓'), ('🏸'), ('🥊'), ('🏆'),
        ('🎲'), ('🎰'), ('🃏'), ('🎴'), ('🀄'),
        ('🧩'), ('🎁'), ('🎀'), ('🎈'), ('🎉'),
        ('🎊'), ('🎋'), ('🎍'), ('🎏'), ('🎐'),
        ('🌟'), ('⚡'), ('🔥'), ('💧'), ('🌈'),
        ('☀️'), ('🌙'), ('⭐'), ('💫'), ('✨')
) AS emojis(emoji)
ON CONFLICT DO NOTHING;
