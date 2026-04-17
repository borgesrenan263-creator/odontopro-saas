const express = require('express');
const cors = require('cors');

const agendaRoutes = require('./routes/agenda.routes');
const relatorioRoutes = require('./routes/relatorio.routes');
const pacienteRoutes = require('./routes/paciente.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/agenda', agendaRoutes);
app.use('/api/relatorio', relatorioRoutes);
app.use('/api/pacientes', pacienteRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/', (req, res) => {
  res.send('🚀 API Clínica rodando');
});

if (require.main === module) {
  app.listen(3000, () => {
    console.log('🔥 Server rodando na porta 3000');
  });
}

module.exports = app;
