const path = require('path');
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
require('dotenv').config();
const { processQuery } = require('./llm');
const { logAudit, getAuditLog } = require('./audit');

const db = new Database('./crime.db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
  const { message, role, history } = req.body;
  let { session_id } = req.body;
  if (!message || !message.trim()) return res.status(400).json({ error: 'Message is required.' });
  if (!['investigator', 'analyst', 'supervisor'].includes(role)) return res.status(400).json({ error: 'Invalid role. Must be investigator, analyst, or supervisor.' });
  if (!session_id) session_id = Math.random().toString(36).substr(2, 9);
  const safeHistory = Array.isArray(history) ? history : [];
  try {
    const result = await processQuery(message, role, safeHistory, db);
    logAudit(db, session_id, role, message, result.sql, result.data ? result.data.length : 0);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ error: 'Processing failed. Please try again.' });
  }
});

app.get('/api/audit', (req, res) => {
  if (req.query.role !== 'supervisor') return res.status(403).json({ error: 'Access restricted to Supervisors only.' });
  return res.status(200).json(getAuditLog(db));
});

app.get('/api/suggestions', (req, res) => {
  res.status(200).json([
    'Show all theft cases in Bengaluru Urban',
    'Which district has the most murder cases?',
    'List open cases in Mysuru',
    'Show criminals with risk score above 7',
    'How many cases are closed versus open?',
    'List all cybercrime cases in 2024',
    'Show hotspots with high risk level',
    'Find cases where accused age is below 25'
  ]);
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString(), ollamaRequired: true });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('KSP Intelligence System running on http://localhost:' + PORT));
