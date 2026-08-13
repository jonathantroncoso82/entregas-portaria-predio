const db = require('../db');

const auditLogger = (action, entityType) => {
  return async (req, res, next) => {
    const originalSend = res.send;

    res.send = function (data) {
      // Log the audit entry
      const logEntry = {
        user_id: req.user?.id || null,
        action: action,
        entity_type: entityType,
        entity_id: req.params.id || null,
        old_values: req.body?.old_values || null,
        new_values: req.body || null,
        ip_address: req.ip || req.connection.remoteAddress,
        user_agent: req.get('user-agent'),
        timestamp: new Date()
      };

      db.query(
        'INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, new_values, ip_address, user_agent, timestamp) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
        [
          logEntry.user_id,
          logEntry.action,
          logEntry.entity_type,
          logEntry.entity_id,
          logEntry.old_values ? JSON.stringify(logEntry.old_values) : null,
          logEntry.new_values ? JSON.stringify(logEntry.new_values) : null,
          logEntry.ip_address,
          logEntry.user_agent,
          logEntry.timestamp
        ]
      ).catch(err => console.error('Audit logging error:', err));

      originalSend.call(this, data);
    };

    next();
  };
};

module.exports = { auditLogger };
