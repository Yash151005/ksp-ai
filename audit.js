function logAudit(db, session_id, user_role, input_query, sql_generated, result_count) {
  try {
    db.prepare('INSERT INTO audit_log (timestamp, user_role, input_query, sql_generated, result_count, session_id) VALUES (?, ?, ?, ?, ?, ?)').run(new Date().toISOString(), user_role, input_query, sql_generated || '', result_count || 0, session_id);
  } catch(e) {}
}

function getAuditLog(db) {
  return db.prepare('SELECT * FROM audit_log ORDER BY id DESC LIMIT 50').all();
}

module.exports = { logAudit, getAuditLog };
