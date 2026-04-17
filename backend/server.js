const express = require('express');
const cors = require('cors');
const path = require('path');

const auth = require('./middlewares/auth.middleware');

const authRoutes = require('./modules/auth/routes');
const pacientesRoutes = require('./modules/pacientes/routes');
const agendaRoutes = require('./modules/agenda/routes');
const dashboardRoutes = require('./modules/dashboard/routes');
const relatorioRoutes = require('./modules/relatorio/routes');
const billingRoutes = require('./modules/billing/routes');
const prontuarioRoutes = require('./modules/prontuarios/routes');
const usuarioRoutes = require('./modules/usuarios/routes');
const backupRoutes = require('./modules/backup/routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// públicas
app.use('/api/auth', authRoutes);
app.use('/api/billing', billingRoutes);

// protegidas
app.use('/api/pacientes', auth, pacientesRoutes);
app.use('/api/agenda', auth, agendaRoutes);
app.use('/api/dashboard', auth, dashboardRoutes);
app.use('/api/relatorio', auth, relatorioRoutes);
app.use('/api/prontuarios', auth, prontuarioRoutes);
app.use('/api/usuarios', auth, usuarioRoutes);
app.use('/api/backup', auth, backupRoutes);   // NOVO

app.listen(3000, () => {
  console.log("🔥 SaaS Clínica rodando");
});
