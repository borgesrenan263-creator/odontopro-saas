const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ erro: 'Token não fornecido.' });

  const parts = authHeader.split(' ');
  if (parts.length !== 2) return res.status(401).json({ erro: 'Token malformado.' });

  const [scheme, token] = parts;
  if (!/^Bearer$/i.test(scheme)) return res.status(401).json({ erro: 'Token malformado.' });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ erro: 'Token inválido.' });
    req.user = decoded; // contém _id, email, nome, role, clinicId
    return next();
  });
};
