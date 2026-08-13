const pool = require('../db');

/**
 * Middleware de auditoria: registra toda ação mutável (POST/PUT/PATCH/DELETE)
 * na tabela audit_logs. Deve ser montado APÓS o middleware de autenticação.
 */
function auditMiddleware(req, res, next) {
  const mutatingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  if (!mutatingMethods.includes(req.method)) {
    return next();
  }

  const originalJson = res.json.bind(res);
  const originalSend = res.send.bind(res);

  const capture = (body) => {
    const userId = req.user ? req.user.id : null;
    const action = req.method;
    const resource = req.baseUrl + req.path;
    const statusCode = res.statusCode;

    pool
      .query(
        `INSERT INTO audit_logs (user_id, action, resource, request_body, response_status, ip_address, user_agent)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          userId,
          action,
          resource,
          JSON.stringify(req.body || {}),
          statusCode,
          req.ip || req.connection.remoteAddress,
          req.headers['user-agent'] || '',
        ]
      )
      .catch((err) => console.error('[audit] failed to write log:', err));
  };

  res.json = (body) => {
    capture(body);
    return originalJson(body);
  };

  res.send = (body) => {
    capture(body);
    return originalSend(body);
  };

  next();
}

module.exports = auditMiddleware;
