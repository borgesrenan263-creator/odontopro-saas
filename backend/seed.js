const bcrypt = require('bcryptjs');
const { usuarios } = require('./services/db.service');

async function seed() {
  const existente = await usuarios.findOne({ email: 'admin@clinica.com' });
  if (!existente) {
    const senhaHash = await bcrypt.hash('123456', 10);
    await usuarios.insert({
      nome: 'Administrador',
      email: 'admin@clinica.com',
      senha: senhaHash,
      perfil: 'admin',
      clinicId: 'clinica_demo_001',
      createdAt: new Date().toISOString()
    });
    console.log('✅ Usuário admin criado: admin@clinica.com / 123456');
  } else {
    console.log('ℹ️ Usuário admin já existe.');
  }
  process.exit(0);
}

seed().catch(console.error);
