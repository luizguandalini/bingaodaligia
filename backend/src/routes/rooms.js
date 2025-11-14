const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');

// GET - Listar salas ativas
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        r.*,
        t.name as theme_name,
        COUNT(DISTINCT rp.id) as players_count
      FROM rooms r
      JOIN themes t ON r.theme_id = t.id
      LEFT JOIN room_players rp ON r.id = rp.room_id
      WHERE r.status != 'finished'
      GROUP BY r.id, t.name
      ORDER BY r.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar salas:', error);
    res.status(500).json({ error: 'Erro ao buscar salas' });
  }
});

// GET - Buscar sala específica
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const roomResult = await pool.query(`
      SELECT r.*, t.name as theme_name
      FROM rooms r
      JOIN themes t ON r.theme_id = t.id
      WHERE r.id = $1
    `, [id]);

    if (roomResult.rows.length === 0) {
      return res.status(404).json({ error: 'Sala não encontrada' });
    }

    const playersResult = await pool.query(
      'SELECT * FROM room_players WHERE room_id = $1 ORDER BY joined_at',
      [id]
    );

    const room = {
      ...roomResult.rows[0],
      players: playersResult.rows
    };

    res.json(room);
  } catch (error) {
    console.error('Erro ao buscar sala:', error);
    res.status(500).json({ error: 'Erro ao buscar sala' });
  }
});

// POST - Criar nova sala
router.post('/', async (req, res) => {
  try {
    const { theme_id, max_players = 10 } = req.body;
    const roomId = uuidv4().substring(0, 8).toUpperCase();

    const result = await pool.query(
      'INSERT INTO rooms (id, theme_id, max_players) VALUES ($1, $2, $3) RETURNING *',
      [roomId, theme_id, max_players]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar sala:', error);
    res.status(500).json({ error: 'Erro ao criar sala' });
  }
});

module.exports = router;
