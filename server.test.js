const request = require('supertest');
const app = require('./server');

describe('Product API', () => {
  it('returns products list', async () => {
    const res = await request(app).get('/products');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0]).toHaveProperty('name');
  });

  it('rejects invalid review payload', async () => {
    const res = await request(app)
      .post('/products/1/reviews')
      .send({ reviewer: '', rating: 10, comment: '' });

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining([
      'Reviewer is required.',
      'Rating must be an integer between 1 and 5.',
      'Comment is required.',
    ]));
  });

  it('accepts a valid review and returns updated product', async () => {
    const payload = { reviewer: 'Test User', rating: 5, comment: 'Great!' };
    const res = await request(app).post('/products/1/reviews').send(payload);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('product');
    expect(res.body.product.reviews.some((r) => r.comment === payload.comment)).toBe(true);
  });
});
