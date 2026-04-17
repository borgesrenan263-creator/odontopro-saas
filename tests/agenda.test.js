const request = require('supertest');
const app = require('../server');

describe('Agenda', () => {
  it('deve criar consulta', async () => {
    const res = await request(app)
      .post('/api/agenda')
      .send({
        paciente: "Teste",
        data: "2026-05-01",
        hora: "10:00",
        duracao: 60,
        procedimento: "Teste"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.paciente).toBe("Teste");
  });

  it('deve impedir conflito de horário', async () => {
    await request(app)
      .post('/api/agenda')
      .send({
        paciente: "A",
        data: "2026-05-02",
        hora: "10:00",
        duracao: 60
      });

    const res = await request(app)
      .post('/api/agenda')
      .send({
        paciente: "B",
        data: "2026-05-02",
        hora: "10:30",
        duracao: 30
      });

    expect(res.body.erro).toBeDefined();
  });
});
