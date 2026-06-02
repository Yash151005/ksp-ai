const fetch = require('node-fetch');

async function processQuery(message, role, history, db) {
  const isKannada = /[\u0C80-\u0CFF]/.test(message);

  const prompt = `You are a SQL expert. Generate a SQLite query to answer this question.

Tables: crimes(id, fir_number, district, police_station, crime_type, date_of_occurrence, accused_name, accused_age, victim_name, latitude, longitude, status, modus_operandi, description), criminals(id, name, age, gender, district, known_associates, crime_history, risk_score), hotspots(id, district, area_name, crime_count, dominant_crime_type, risk_level)

Districts: Bengaluru Urban, Mysuru, Hubballi-Dharwad, Mangaluru, Belagavi, Kalaburagi, Ballari, Shivamogga, Tumakuru, Vijayapura
Crime types: Theft, Murder, Robbery, Assault, Fraud, Kidnapping, Cybercrime, Rape, Dacoity, Eve Teasing
Statuses: Open, Closed, Under Investigation, Chargesheeted

Question: ${message}

Examples of correct queries:
- "Show theft cases" → SELECT * FROM crimes WHERE crime_type='Theft' LIMIT 20
- "Which district has most murders" → SELECT district, COUNT(*) as count FROM crimes WHERE crime_type='Murder' GROUP BY district ORDER BY count DESC
- "Show open cases" → SELECT * FROM crimes WHERE status='Open' LIMIT 20
- "Criminal risk scores" → SELECT name, risk_score FROM criminals ORDER BY risk_score DESC LIMIT 20

Generate a valid SQLite SELECT query for the question. Keep the answer brief and helpful.

Respond with ONLY this JSON format:
{"sql":"SELECT...","answer":"Brief answer"}`;

  const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
  let rawResponse;

  try {
    const response = await fetch(ollamaUrl + '/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama2',
        prompt: prompt,
        stream: false,
        options: { temperature: 0.05, num_predict: 400 }
      })
    });
    if (!response.ok) throw new Error('Ollama status ' + response.status);
    const json = await response.json();
    rawResponse = json.response;
  } catch (err) {
    return buildFallback(message, db, role, isKannada, 'Ollama is not running. Please open a terminal and run: ollama serve');
  }

  let parsed;
  try {
    const start = rawResponse.indexOf('{');
    const end = rawResponse.lastIndexOf('}');
    if (start === -1 || end === -1) throw new Error('no json');
    let jsonStr = rawResponse.slice(start, end + 1);
    parsed = JSON.parse(jsonStr);
    if (!parsed.sql || !parsed.answer) throw new Error('missing fields');
  } catch (err) {
    console.error('Parse error:', err.message, 'Raw:', rawResponse.substring(0, 150));
    return buildFallback(message, db, role, isKannada, null);
  }

  let rows = [];
  try {
    rows = db.prepare(parsed.sql).all();
  } catch (err) {
    console.error('SQL error:', err.message, 'Query:', parsed.sql);
    return buildFallback(message, db, role, isKannada, null);
  }

  if (role === 'analyst') {
    rows = rows.map(r => {
      const c = Object.assign({}, r);
      delete c.accused_name;
      delete c.victim_name;
      return c;
    });
  }
  if (role === 'supervisor') {
    rows = rows.slice(0, 5);
  }

  return {
    sql: parsed.sql,
    explanation: 'Query generated from your question.',
    answer: parsed.answer,
    insights: ['Review the data carefully.', 'Compare results across districts.'],
    confidence: 'medium',
    language: isKannada ? 'kn' : 'en',
    chart_type: rows.length > 0 ? (rows[0].count !== undefined || rows[0]['COUNT(*)'] !== undefined || Object.keys(rows[0]).length === 2) ? 'bar' : 'table' : 'table',
    data: rows
  };
}

function buildFallback(message, db, role, isKannada, errorMsg) {
  const msg = message.toLowerCase();
  let sql;

  if (msg.includes('theft')) {
    sql = "SELECT * FROM crimes WHERE crime_type='Theft' ORDER BY date_of_occurrence DESC LIMIT 20";
  } else if (msg.includes('murder')) {
    sql = "SELECT * FROM crimes WHERE crime_type='Murder' ORDER BY date_of_occurrence DESC LIMIT 20";
  } else if (msg.includes('cybercrime') || msg.includes('cyber')) {
    sql = "SELECT * FROM crimes WHERE crime_type='Cybercrime' ORDER BY date_of_occurrence DESC LIMIT 20";
  } else if (msg.includes('robbery')) {
    sql = "SELECT * FROM crimes WHERE crime_type='Robbery' ORDER BY date_of_occurrence DESC LIMIT 20";
  } else if (msg.includes('assault')) {
    sql = "SELECT * FROM crimes WHERE crime_type='Assault' ORDER BY date_of_occurrence DESC LIMIT 20";
  } else if (msg.includes('open')) {
    sql = "SELECT * FROM crimes WHERE status='Open' ORDER BY date_of_occurrence DESC LIMIT 20";
  } else if (msg.includes('closed')) {
    sql = "SELECT * FROM crimes WHERE status='Closed' ORDER BY date_of_occurrence DESC LIMIT 20";
  } else if (msg.includes('hotspot') || msg.includes('high risk')) {
    sql = "SELECT * FROM hotspots WHERE risk_level='High' ORDER BY crime_count DESC";
  } else if (msg.includes('criminal') || msg.includes('risk')) {
    sql = "SELECT * FROM criminals ORDER BY risk_score DESC LIMIT 20";
  } else if (msg.includes('district') || msg.includes('compare') || msg.includes('which')) {
    sql = "SELECT district, COUNT(*) as count FROM crimes GROUP BY district ORDER BY count DESC";
  } else {
    sql = "SELECT district, crime_type, COUNT(*) as count FROM crimes GROUP BY district, crime_type ORDER BY count DESC LIMIT 20";
  }

  let rows = [];
  try {
    rows = db.prepare(sql).all();
  } catch (e) {
    rows = [];
  }

  if (role === 'analyst') {
    rows = rows.map(r => {
      const c = Object.assign({}, r);
      delete c.accused_name;
      delete c.victim_name;
      return c;
    });
  }
  if (role === 'supervisor') {
    rows = rows.slice(0, 5);
  }

  return {
    sql: sql,
    explanation: 'Auto-generated query based on keywords in your question.',
    answer: errorMsg || 'Here are the most relevant records I found based on your question.',
    insights: ['Review these records carefully for emerging patterns.', 'Consider cross-referencing with the criminals table for repeat offenders.'],
    confidence: 'low',
    language: isKannada ? 'kn' : 'en',
    chart_type: 'table',
    data: rows
  };
}

module.exports = { processQuery, buildFallback };
