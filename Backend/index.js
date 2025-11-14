require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { db, runMigrations } = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

app.use(cors());
app.use(express.json());

runMigrations();

// Promise wrappers
const run = (sql, params=[]) => new Promise((res, rej) =>
  db.run(sql, params, function(err) { if (err) rej(err); else res(this); })
);
const get = (sql, params=[]) => new Promise((res, rej) =>
  db.get(sql, params, (err, row) => { if (err) rej(err); else res(row); })
);
const all = (sql, params=[]) => new Promise((res, rej) =>
  db.all(sql, params, (err, rows) => { if (err) rej(err); else res(rows); })
);

// Auth
app.post('/api/auth/signup', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username & password required' });
  const hash = await bcrypt.hash(password, 10);
  try {
    const result = await run('INSERT INTO users (username, password_hash) VALUES (?, ?)', [username, hash]);
    const user = { id: result.lastID, username };
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch (err) {
    if (err && err.message && err.message.includes('UNIQUE')) return res.status(400).json({ error: 'username taken' });
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const row = await get('SELECT id, username, password_hash FROM users WHERE username = ?', [username]);
  if (!row) return res.status(400).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, row.password_hash);
  if (!ok) return res.status(400).json({ error: 'invalid credentials' });
  const token = jwt.sign({ id: row.id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: row.id, username: row.username } });
});

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'no token' });
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'invalid token' });
  }
}

// Tasks
app.get('/api/tasks', authMiddleware, async (req, res) => {
  const rows = await all('SELECT * FROM tasks WHERE user_id = ? ORDER BY due_date IS NULL, due_date ASC, created_at DESC', [req.userId]);
  res.json(rows);
});

app.post('/api/tasks', authMiddleware, async (req, res) => {
  const { title, description, category, priority, due_date } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  try {
    const result = await run(
      `INSERT INTO tasks (user_id, title, description, category, priority, due_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.userId, title, description||'', category||'Personal', priority||'Medium', due_date||null]
    );
    const newTask = await get('SELECT * FROM tasks WHERE id = ?', [result.lastID]);
    res.json(newTask);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

app.put('/api/tasks/:id', authMiddleware, async (req, res) => {
  const id = req.params.id;
  const task = await get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, req.userId]);
  if (!task) return res.status(404).json({ error: 'task not found' });

  const fields = ['title','description','category','priority','due_date','completed'];
  const updates = [];
  const params = [];
  fields.forEach(f => {
    if (req.body[f] !== undefined) { updates.push(`${f} = ?`); params.push(req.body[f]); }
  });
  if (updates.length === 0) return res.status(400).json({ error: 'no updates provided' });
  params.push(id);
  try {
    await run(`UPDATE tasks SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, params);
    const updated = await get('SELECT * FROM tasks WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

app.delete('/api/tasks/:id', authMiddleware, async (req, res) => {
  const id = req.params.id;
  await run('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, req.userId]);
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
