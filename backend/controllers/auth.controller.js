const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');

async function login(req, res) {
  const { email, senha } = req.body;

  if (email === 'admin@clinica.com' && senha === '123456') {
    const token = jwt.sign(
      {
        email,
        clinicId: 'clinic_demo_001'
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.json({ token });
  }

  return res.status(401).json({ erro: 'Credenciais inválidas' });
}

module.exports = { login };
