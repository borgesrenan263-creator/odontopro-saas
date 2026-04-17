const bcrypt = require('bcryptjs');
const { usuarios } = require('../../services/db.service');

// Seed: criar admin se não existir
async function seedAdmin() {
  const admin = await usuarios.findOne({ email: 'admin@clinica.com' });
  if (!admin) {
    const hash = await bcrypt.hash('123456', 10);
    await usuarios.insert({
      email: 'admin@clinica.com',
      nome: 'Administrador',
      senha: hash,
      role: 'admin',
      clinicId: 'clinic_demo_001',
      createdAt: new Date().toISOString()
    });
    console.log('✅ Admin criado: admin@clinica.com / 123456');
  }
}
seedAdmin();

// Listar usuários (apenas admin)
async function listar(req, res) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }
    const dados = await usuarios.find({ clinicId: req.user.clinicId });
    // Não enviar senha
    res.json(dados.map(u => ({ _id: u._id, email: u.email, nome: u.nome, role: u.role, createdAt: u.createdAt })));
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

// Criar usuário (apenas admin)
async function criar(req, res) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }
    const { email, nome, senha, role } = req.body;
    if (!email || !nome || !senha) {
      return res.status(400).json({ erro: 'Campos obrigatórios: email, nome, senha' });
    }

    const existente = await usuarios.findOne({ email });
    if (existente) {
      return res.status(409).json({ erro: 'E-mail já cadastrado.' });
    }

    const hash = await bcrypt.hash(senha, 10);
    const novo = await usuarios.insert({
      email,
      nome,
      senha: hash,
      role: role || 'dentista',
      clinicId: req.user.clinicId,
      createdAt: new Date().toISOString()
    });
    const { senha: _, ...usuarioSemSenha } = novo;
    res.status(201).json(usuarioSemSenha);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

// Deletar usuário (apenas admin, não pode deletar a si mesmo nem último admin)
async function remover(req, res) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }
    const { id } = req.params;

    // Não pode deletar a si mesmo
    if (id === req.user._id) {
      return res.status(400).json({ erro: 'Você não pode deletar seu próprio usuário.' });
    }

    // Verificar se é o último admin
    const admins = await usuarios.find({ clinicId: req.user.clinicId, role: 'admin' });
    const usuarioAlvo = await usuarios.findOne({ _id: id });
    if (usuarioAlvo.role === 'admin' && admins.length <= 1) {
      return res.status(400).json({ erro: 'Não é possível deletar o último administrador.' });
    }

    const numRemoved = await usuarios.remove({ _id: id }, {});
    if (numRemoved === 0) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }
    res.json({ mensagem: 'Usuário removido com sucesso.' });
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

module.exports = { listar, criar, remover };
