const request = require('supertest');
const app = require('../server');

describe('Health Check', () => {
  it('GET / deve responder OK', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
  });
});
