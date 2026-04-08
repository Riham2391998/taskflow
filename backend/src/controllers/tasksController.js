const { validationResult } = require('express-validator');
const db = require('../config/db');

// GET /api/tasks
exports.getTasks = async (req, res) => {
  const { status, priority, search, sort = 'created_at', order = 'DESC' } = req.query;
  const userId = req.user.id;

  try {
    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [userId];

    if (status) { query += ' AND status = ?'; params.push(status); }
    if (priority) { query += ' AND priority = ?'; params.push(priority); }
    if (search) { query += ' AND (title LIKE ? OR description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

    const validSortCols = ['created_at', 'updated_at', 'due_date', 'title', 'priority'];
    const sortCol = validSortCols.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${sortCol} ${sortOrder}`;

    const [rows] = await db.query(query, params);

    // Parse tags JSON
    const tasks = rows.map(t => ({
      ...t,
      tags: t.tags ? JSON.parse(t.tags) : [],
    }));

    const [countRows] = await db.query(
      'SELECT status, COUNT(*) as count FROM tasks WHERE user_id = ? GROUP BY status',
      [userId]
    );
    const stats = { todo: 0, in_progress: 0, done: 0 };
    countRows.forEach(r => { stats[r.status] = r.count; });

    return res.json({ success: true, data: tasks, stats });
  } catch (err) {
    console.error('GetTasks error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch tasks.' });
  }
};

// GET /api/tasks/:id
exports.getTask = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    const task = { ...rows[0], tags: rows[0].tags ? JSON.parse(rows[0].tags) : [] };
    return res.json({ success: true, data: task });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch task.' });
  }
};

// POST /api/tasks
exports.createTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, errors: errors.array() });
  }

  const { title, description, status, priority, due_date, tags } = req.body;

  try {
    const tagsJson = tags && Array.isArray(tags) ? JSON.stringify(tags) : null;
    const [result] = await db.query(
      'INSERT INTO tasks (user_id, title, description, status, priority, due_date, tags) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, title, description || null, status || 'todo', priority || 'medium', due_date || null, tagsJson]
    );

    const [rows] = await db.query('SELECT * FROM tasks WHERE id = ?', [result.insertId]);
    const task = { ...rows[0], tags: rows[0].tags ? JSON.parse(rows[0].tags) : [] };

    return res.status(201).json({ success: true, message: 'Task created!', data: task });
  } catch (err) {
    console.error('CreateTask error:', err);
    return res.status(500).json({ success: false, message: 'Failed to create task.' });
  }
};

// PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, errors: errors.array() });
  }

  const { title, description, status, priority, due_date, tags } = req.body;

  try {
    const [existing] = await db.query(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const tagsJson = tags && Array.isArray(tags) ? JSON.stringify(tags) : null;
    await db.query(
      `UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, tags = ?
       WHERE id = ? AND user_id = ?`,
      [title, description || null, status, priority, due_date || null, tagsJson, req.params.id, req.user.id]
    );

    const [rows] = await db.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    const task = { ...rows[0], tags: rows[0].tags ? JSON.parse(rows[0].tags) : [] };

    return res.json({ success: true, message: 'Task updated!', data: task });
  } catch (err) {
    console.error('UpdateTask error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update task.' });
  }
};

// PATCH /api/tasks/:id/status
exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['todo', 'in_progress', 'done'];
  if (!validStatuses.includes(status)) {
    return res.status(422).json({ success: false, message: 'Invalid status value.' });
  }

  try {
    const [existing] = await db.query(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    await db.query('UPDATE tasks SET status = ? WHERE id = ?', [status, req.params.id]);
    return res.json({ success: true, message: 'Status updated!', data: { status } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update status.' });
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM tasks WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    return res.json({ success: true, message: 'Task deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete task.' });
  }
};
