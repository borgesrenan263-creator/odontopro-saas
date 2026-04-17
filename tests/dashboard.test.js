const request = require('supertest');
const app = require('../server');

describe('Dashboard', () => {
  it('deve retornar dados do dashboard', async () => {
    const res = await request(app).get('/api/dashboard');

    expect(res.statusCode).toBe(200);
    expect(res.body.faturamentoTotal).toBeDefined();
  });
});
