const request = require('supertest');
const app = require('../../src/app');

describe('Health & Observability Endpoints', () => {
  it('GET /health/liveness should return 200 UP', async () => {
    const res = await request(app).get('/health/liveness');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('UP');
    expect(res.body.message).toEqual('Service is alive');
  });

  it('GET /health should return status and database connection info', async () => {
    const res = await request(app).get('/health');
    expect([200, 503]).toContain(res.statusCode);
    expect(res.body).toHaveProperty('status');
    expect(res.body).toHaveProperty('uptime');
    expect(res.body).toHaveProperty('database');
  });

  it('GET /metrics should return Prometheus metrics payload', async () => {
    const res = await request(app).get('/metrics');
    expect(res.statusCode).toEqual(200);
    expect(res.text).toContain('http_requests_total');
  });

  it('GET /api-docs/ should render Swagger UI HTML', async () => {
    const res = await request(app).get('/api-docs/');
    expect([200, 301]).toContain(res.statusCode);
  });
});
