const request = require('supertest');
const app = require('../server');
const { agendaDB } = require('../services/db.service');
const { pacienteDB } = require('../services/paciente.db');

describe('Financeiro', () => {

  let consultaId;
  let pacienteId;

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

    // 🔥 criar paciente
    const resPaciente = await request(app)
      .post('/api/pacientes')
      .send({
        nome: "Financeiro Teste",
        telefone: "123",
        cpf: "000"
      });

    pacienteId = resPaciente.body._id;
  });

  it('deve criar consulta com valor', async () => {
    const res = await request(app)
      .post('/api/agenda')
      .send({
        pacienteId: pacienteId,
        data: "2026-06-10",
        hora: "09:00",
        duracao: 60,
        procedimento: "Canal",
        valor: 500
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.valor).toBe(500);

    consultaId = res.body._id;
  });

  it('deve marcar consulta como paga', async () => {
    const res = await request(app)
      .patch(`/api/agenda/${consultaId}/pagar`);

    expect(res.statusCode).toBe(200);
    expect(res.body.mensagem).toContain("paga");
  });

  it('dashboard deve refletir pagamento', async () => {
    const res = await request(app).get('/api/dashboard');

    expect(res.body.totalPago).toBe(500);
  });

});
