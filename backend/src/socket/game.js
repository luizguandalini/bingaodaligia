const pool = require('../config/database');

// Armazenar salas ativas em memória para performance
const activeSessions = new Map();

// Função para gerar cartela aleatória
function generateCard(items, size = 5) {
  const totalCells = size * size;
  const freeCenter = Math.floor(totalCells / 2);
  const card = [];

  // Embaralhar itens
  const shuffled = [...items].sort(() => Math.random() - 0.5);

  for (let i = 0; i < totalCells; i++) {
    if (i === freeCenter) {
      card.push({ value: 'FREE', isFree: true, marked: true });
    } else {
      const itemIndex = i < freeCenter ? i : i - 1;
      card.push({
        value: shuffled[itemIndex % shuffled.length],
        isFree: false,
        marked: false
      });
    }
  }

  return card;
}

// Verificar se há bingo
function checkBingo(card, size = 5) {
  const results = {
    hasBingo: false,
    patterns: []
  };

  // Converter para matriz
  const matrix = [];
  for (let i = 0; i < size; i++) {
    matrix.push(card.slice(i * size, (i + 1) * size));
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

  // Verificar diagonal principal (top-left to bottom-right)
  if (matrix.every((row, i) => row[i].marked)) {
    results.hasBingo = true;
    results.patterns.push({ type: 'diagonal', index: 0 });
  }

  // Verificar diagonal secundária (top-right to bottom-left)
  if (matrix.every((row, i) => row[size - 1 - i].marked)) {
    results.hasBingo = true;
    results.patterns.push({ type: 'diagonal', index: 1 });
  }

  return results;
}

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Jogador conectado: ${socket.id}`);

    // Criar ou entrar em sala
    socket.on('join_room', async ({ roomId, playerName, playerId }) => {
      try {
        // Buscar informações da sala
        const roomResult = await pool.query('SELECT * FROM rooms WHERE id = $1', [roomId]);

        if (roomResult.rows.length === 0) {
          socket.emit('error', { message: 'Sala não encontrada' });
          return;
        }

        const room = roomResult.rows[0];

        // Verificar se a sala está cheia
        const playersCount = await pool.query(
          'SELECT COUNT(*) FROM room_players WHERE room_id = $1',
          [roomId]
        );

        if (parseInt(playersCount.rows[0].count) >= room.max_players) {
          socket.emit('error', { message: 'Sala cheia' });
          return;
        }

        // Buscar itens do tema
        const itemsResult = await pool.query(
          'SELECT * FROM theme_items WHERE theme_id = $1',
          [room.theme_id]
        );

        if (itemsResult.rows.length < 24) {
          socket.emit('error', { message: 'Tema não tem itens suficientes' });
          return;
        }

        // Gerar cartela para o jogador
        const card = generateCard(itemsResult.rows);

        // Verificar se jogador já existe na sala
        const existingPlayer = await pool.query(
          'SELECT * FROM room_players WHERE room_id = $1 AND player_id = $2',
          [roomId, playerId]
        );

        let playerCard;

        if (existingPlayer.rows.length > 0) {
          // Jogador reconectando, usar cartela existente
          playerCard = existingPlayer.rows[0].card;
        } else {
          // Novo jogador, salvar no banco
          await pool.query(
            'INSERT INTO room_players (room_id, player_id, player_name, card) VALUES ($1, $2, $3, $4)',
            [roomId, playerId, playerName, JSON.stringify(card)]
          );
          playerCard = card;
        }

        // Juntar socket à sala
        socket.join(roomId);
        socket.roomId = roomId;
        socket.playerId = playerId;

        // Buscar todos os jogadores
        const allPlayers = await pool.query(
          'SELECT player_id, player_name, joined_at FROM room_players WHERE room_id = $1',
          [roomId]
        );

        // Enviar informações para o jogador
        socket.emit('joined_room', {
          roomId,
          card: playerCard,
          currentDraw: room.current_draw || [],
          status: room.status,
          players: allPlayers.rows
        });

        // Notificar outros jogadores
        socket.to(roomId).emit('player_joined', {
          playerId,
          playerName,
          playersCount: allPlayers.rows.length
        });

        console.log(`✅ ${playerName} entrou na sala ${roomId}`);
      } catch (error) {
        console.error('Erro ao entrar na sala:', error);
        socket.emit('error', { message: 'Erro ao entrar na sala' });
      }
    });

    // Iniciar jogo
    socket.on('start_game', async ({ roomId }) => {
      try {
        // Atualizar status da sala
        await pool.query(
          'UPDATE rooms SET status = $1, started_at = CURRENT_TIMESTAMP WHERE id = $2',
          ['playing', roomId]
        );

        // Buscar informações do tema
        const roomData = await pool.query(
          'SELECT theme_id FROM rooms WHERE id = $1',
          [roomId]
        );

        const itemsResult = await pool.query(
          'SELECT * FROM theme_items WHERE theme_id = $1',
          [roomData.rows[0].theme_id]
        );

        const items = itemsResult.rows;
        const shuffledItems = [...items].sort(() => Math.random() - 0.5);

        // Iniciar sessão de sorteio
        activeSessions.set(roomId, {
          items: shuffledItems,
          currentIndex: 0,
          interval: null
        });

        io.to(roomId).emit('game_started', { totalItems: items.length });

        // Iniciar sorteio automático a cada 3 segundos
        const session = activeSessions.get(roomId);
        session.interval = setInterval(async () => {
          if (session.currentIndex < session.items.length) {
            const drawnItem = session.items[session.currentIndex];

            // Atualizar banco de dados
            await pool.query(
              `UPDATE rooms
               SET current_draw = current_draw || $1::jsonb
               WHERE id = $2`,
              [JSON.stringify(drawnItem), roomId]
            );

            // Emitir item sorteado
            io.to(roomId).emit('item_drawn', {
              item: drawnItem,
              index: session.currentIndex,
              total: session.items.length
            });

            session.currentIndex++;
          } else {
            // Fim do sorteio
            clearInterval(session.interval);
            activeSessions.delete(roomId);

            await pool.query(
              'UPDATE rooms SET status = $1, finished_at = CURRENT_TIMESTAMP WHERE id = $2',
              ['finished', roomId]
            );

            io.to(roomId).emit('game_ended', { reason: 'all_items_drawn' });
          }
        }, 3000);

        console.log(`🎮 Jogo iniciado na sala ${roomId}`);
      } catch (error) {
        console.error('Erro ao iniciar jogo:', error);
        socket.emit('error', { message: 'Erro ao iniciar jogo' });
      }
    });

    // Marcar posição
    socket.on('mark_position', async ({ roomId, playerId, position }) => {
      try {
        // Buscar cartela do jogador
        const result = await pool.query(
          'SELECT card, marked_positions FROM room_players WHERE room_id = $1 AND player_id = $2',
          [roomId, playerId]
        );

        if (result.rows.length === 0) {
          return;
        }

        let card = result.rows[0].card;
        let markedPositions = result.rows[0].marked_positions || [];

        // Marcar posição
        if (!markedPositions.includes(position)) {
          markedPositions.push(position);
          card[position].marked = true;

          // Atualizar no banco
          await pool.query(
            'UPDATE room_players SET card = $1, marked_positions = $2 WHERE room_id = $3 AND player_id = $4',
            [JSON.stringify(card), JSON.stringify(markedPositions), roomId, playerId]
          );
        }

        // Verificar bingo
        const bingoResult = checkBingo(card);

        if (bingoResult.hasBingo) {
          // Verificar se já não há vencedor
          const roomCheck = await pool.query(
            'SELECT winner_id FROM rooms WHERE id = $1',
            [roomId]
          );

          if (!roomCheck.rows[0].winner_id) {
            // Primeiro a fazer bingo!
            await pool.query(
              'UPDATE rooms SET winner_id = $1, status = $2, finished_at = CURRENT_TIMESTAMP WHERE id = $3',
              [playerId, 'finished', roomId]
            );

            // Parar sorteio
            const session = activeSessions.get(roomId);
            if (session && session.interval) {
              clearInterval(session.interval);
              activeSessions.delete(roomId);
            }

            // Buscar nome do jogador
            const playerResult = await pool.query(
              'SELECT player_name FROM room_players WHERE room_id = $1 AND player_id = $2',
              [roomId, playerId]
            );

            // Notificar todos
            io.to(roomId).emit('bingo', {
              winnerId: playerId,
              winnerName: playerResult.rows[0].player_name,
              patterns: bingoResult.patterns
            });

            console.log(`🎉 BINGO! ${playerResult.rows[0].player_name} venceu na sala ${roomId}`);
          }
        }
      } catch (error) {
        console.error('Erro ao marcar posição:', error);
      }
    });

    // Sair da sala
    socket.on('leave_room', async ({ roomId, playerId }) => {
      socket.leave(roomId);

      // Notificar outros jogadores
      socket.to(roomId).emit('player_left', { playerId });

      console.log(`👋 Jogador ${playerId} saiu da sala ${roomId}`);
    });

    // Desconexão
    socket.on('disconnect', () => {
      console.log(`❌ Jogador desconectado: ${socket.id}`);

      // Limpar sessões se necessário
      if (socket.roomId) {
        socket.to(socket.roomId).emit('player_disconnected', { playerId: socket.playerId });
      }
    });
  });
};
