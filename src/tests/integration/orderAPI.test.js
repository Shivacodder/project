const request = require('supertest');
const app = require('../../app');
 
describe('POST /api/v1/orders', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).post('/api/v1/orders').send({ books: [] });
    expect(res.statusCode).toBe(401);
  });
});