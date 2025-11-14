const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');

// Configuração do multer para upload de imagens
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Apenas imagens são permitidas!'));
  }
});

// GET - Listar todos os temas
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        t.*,
        COUNT(ti.id) as items_count
      FROM themes t
      LEFT JOIN theme_items ti ON t.id = ti.theme_id
      GROUP BY t.id
      ORDER BY t.is_default DESC, t.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar temas:', error);
    res.status(500).json({ error: 'Erro ao buscar temas' });
  }
});

// GET - Buscar tema específico com itens
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const themeResult = await pool.query('SELECT * FROM themes WHERE id = $1', [id]);

    if (themeResult.rows.length === 0) {
      return res.status(404).json({ error: 'Tema não encontrado' });
    }

    const itemsResult = await pool.query(
      'SELECT * FROM theme_items WHERE theme_id = $1 ORDER BY order_index',
      [id]
    );

    const theme = {
      ...themeResult.rows[0],
      items: itemsResult.rows
    };

    res.json(theme);
  } catch (error) {
    console.error('Erro ao buscar tema:', error);
    res.status(500).json({ error: 'Erro ao buscar tema' });
  }
});

// POST - Criar novo tema
router.post('/', async (req, res) => {
  try {
    const { name, description, marker_image } = req.body;

    const result = await pool.query(
      'INSERT INTO themes (name, description, marker_image) VALUES ($1, $2, $3) RETURNING *',
      [name, description, marker_image]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar tema:', error);
    if (error.constraint === 'themes_name_key') {
      return res.status(400).json({ error: 'Já existe um tema com este nome' });
    }
    res.status(500).json({ error: 'Erro ao criar tema' });
  }
});

// POST - Upload de imagem
router.post('/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem enviada' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({ imageUrl });
  } catch (error) {
    console.error('Erro no upload:', error);
    res.status(500).json({ error: 'Erro ao fazer upload da imagem' });
  }
});

// POST - Adicionar item ao tema
router.post('/:id/items', async (req, res) => {
  try {
    const { id } = req.params;
    const { image_url, name, order_index } = req.body;

    const result = await pool.query(
      'INSERT INTO theme_items (theme_id, image_url, name, order_index) VALUES ($1, $2, $3, $4) RETURNING *',
      [id, image_url, name, order_index]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao adicionar item:', error);
    res.status(500).json({ error: 'Erro ao adicionar item ao tema' });
  }
});

// PUT - Atualizar tema
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, marker_image } = req.body;

    const result = await pool.query(
      `UPDATE themes
       SET name = $1, description = $2, marker_image = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [name, description, marker_image, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tema não encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar tema:', error);
    res.status(500).json({ error: 'Erro ao atualizar tema' });
  }
});

// DELETE - Deletar tema
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM themes WHERE id = $1 AND is_default = FALSE RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tema não encontrado ou não pode ser deletado' });
    }

    res.json({ message: 'Tema deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar tema:', error);
    res.status(500).json({ error: 'Erro ao deletar tema' });
  }
});

// DELETE - Deletar item do tema
router.delete('/:themeId/items/:itemId', async (req, res) => {
  try {
    const { themeId, itemId } = req.params;

    const result = await pool.query(
      'DELETE FROM theme_items WHERE id = $1 AND theme_id = $2 RETURNING *',
      [itemId, themeId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }

    res.json({ message: 'Item deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar item:', error);
    res.status(500).json({ error: 'Erro ao deletar item' });
  }
});

module.exports = router;
