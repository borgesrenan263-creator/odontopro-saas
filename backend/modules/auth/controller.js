const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { usuarios } = require('../../services/db.service');
const { JWT_SECRET } = require('../../config/env');

async function login(req, res) {
  try {
    const { email, senha } = req.body;
    const usuario = await usuarios.findOne({ email });
    if (!usuario) {
      return res.status(401).json({ erro: 'Credenciais inválidas.' });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'Credenciais inválidas.' });
    }

    const token = jwt.sign(
      {
        _id: usuario._id,
        email: usuario.email,
        nome: usuario.nome,
        role: usuario.role,
        clinicId: usuario.clinicId
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      user: {
        _id: usuario._id,
        email: usuario.email,
        nome: usuario.nome,
        role: usuario.role
      }
    });
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

module.exports = { login };
