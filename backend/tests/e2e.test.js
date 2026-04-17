const request = require('supertest');
const app = require('../server');
const { agendaDB } = require('../services/db.service');
const { pacienteDB } = require('../services/paciente.db');

describe('E2E - Fluxo completo da clínica', () => {

  let pacienteId;
  let consultaId;

  beforeAll(async () => {
    // limpar bancos
    const consultas = await agendaDB.find({});
    for (let c of consultas) {
      await agendaDB.remove({ _id: c._id });
    }

    const pacientes = await pacienteDB.find({});
    for (let p of pacientes) {
      await pacienteDB.remove({ _id: p._id });
    }
  });

  it('fluxo completo', async () => {

    // 🔹 1. criar paciente
    const pacienteRes = await request(app)
      .post('/api/pacientes')
      .send({
        nome: "E2E Teste",
        telefone: "999",
        cpf: "111"
      });

    expect(pacienteRes.statusCode).toBe(200);
    pacienteId = pacienteRes.body._id;

    // 🔹 2. criar consulta
    const consultaRes = await request(app)
      .post('/api/agenda')
      .send({
        pacienteId,
        data: "2026-07-01",
        hora: "10:00",
        duracao: 60,
        procedimento: "Canal",
        valor: 800
      });

    expect(consultaRes.statusCode).toBe(200);
    consultaId = consultaRes.body._id;

    // 🔹 3. marcar pagamento
    const pagamentoRes = await request(app)
      .patch(`/api/agenda/${consultaId}/pagar`);

    expect(pagamentoRes.statusCode).toBe(200);

    // 🔹 4. histórico do paciente
    const historicoRes = await request(app)
      .get(`/api/pacientes/${pacienteId}/historico`);

    expect(historicoRes.statusCode).toBe(200);
    expect(historicoRes.body.consultas.length).toBe(1);

    // 🔹 5. dashboard
    const dashRes = await request(app)
      .get('/api/dashboard');

    expect(dashRes.statusCode).toBe(200);
    expect(dashRes.body.totalPago).toBe(800);

  });

});
