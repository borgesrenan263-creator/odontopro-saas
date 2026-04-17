const request = require('supertest');
const app = require('../server');

describe('Pacientes', () => {
  it('deve criar um paciente', async () => {
    const res = await request(app)
      .post('/api/pacientes')
      .send({
        nome: "Teste",
        telefone: "123",
        cpf: "000"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.nome).toBe("Teste");
  });
});
