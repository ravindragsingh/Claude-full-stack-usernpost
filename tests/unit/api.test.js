import request from 'supertest'
import app from '../../src/api/server.js'

describe('GET /api/health', () => {
  it('returns status ok', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })
})

describe('Users API', () => {
  it('GET /api/users returns array with seed data', async () => {
    const res = await request(app).get('/api/users')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body.length).toBeGreaterThanOrEqual(3)
  })

  it('POST /api/users creates a new user', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ name: 'Test User', email: 'test@example.com' })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ name: 'Test User', email: 'test@example.com' })
    expect(res.body.id).toBeDefined()
    expect(res.body.createdAt).toBeDefined()
  })

  it('POST /api/users returns 400 when fields missing', async () => {
    const res = await request(app).post('/api/users').send({ name: 'No Email' })
    expect(res.status).toBe(400)
  })

  it('GET /api/users/:id returns user for valid id', async () => {
    const res = await request(app).get('/api/users/1')
    expect(res.status).toBe(200)
    expect(res.body.id).toBe(1)
  })

  it('GET /api/users/:id returns 404 for missing id', async () => {
    const res = await request(app).get('/api/users/9999')
    expect(res.status).toBe(404)
  })

  it('PUT /api/users/:id updates the user', async () => {
    const res = await request(app)
      .put('/api/users/2')
      .send({ name: 'Bobby Updated' })
    expect(res.status).toBe(200)
    expect(res.body.name).toBe('Bobby Updated')
    expect(res.body.id).toBe(2)
  })

  it('DELETE /api/users/:id removes user and returns 404 after', async () => {
    const create = await request(app)
      .post('/api/users')
      .send({ name: 'To Delete', email: 'del@example.com' })
    const id = create.body.id
    const del = await request(app).delete(`/api/users/${id}`)
    expect(del.status).toBe(204)
    const check = await request(app).get(`/api/users/${id}`)
    expect(check.status).toBe(404)
  })

  it('DELETE /api/users/:id returns 404 for missing id', async () => {
    const res = await request(app).delete('/api/users/9999')
    expect(res.status).toBe(404)
  })
})

describe('Posts API', () => {
  it('GET /api/posts returns array with seed data', async () => {
    const res = await request(app).get('/api/posts')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body.length).toBeGreaterThanOrEqual(4)
  })

  it('GET /api/posts?userId=1 filters by userId', async () => {
    const res = await request(app).get('/api/posts?userId=1')
    expect(res.status).toBe(200)
    expect(res.body.every(p => p.userId === 1)).toBe(true)
  })

  it('POST /api/posts creates a new post', async () => {
    const res = await request(app)
      .post('/api/posts')
      .send({ title: 'New Post', body: 'Content here', userId: 1 })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ title: 'New Post', body: 'Content here', userId: 1 })
    expect(res.body.id).toBeDefined()
  })

  it('POST /api/posts returns 400 when fields missing', async () => {
    const res = await request(app).post('/api/posts').send({ title: 'No body or userId' })
    expect(res.status).toBe(400)
  })

  it('GET /api/posts/:id returns post for valid id', async () => {
    const res = await request(app).get('/api/posts/1')
    expect(res.status).toBe(200)
    expect(res.body.id).toBe(1)
  })

  it('GET /api/posts/:id returns 404 for missing id', async () => {
    const res = await request(app).get('/api/posts/9999')
    expect(res.status).toBe(404)
  })

  it('PUT /api/posts/:id updates the post', async () => {
    const res = await request(app)
      .put('/api/posts/1')
      .send({ title: 'Updated Title' })
    expect(res.status).toBe(200)
    expect(res.body.title).toBe('Updated Title')
  })

  it('DELETE /api/posts/:id removes post', async () => {
    const create = await request(app)
      .post('/api/posts')
      .send({ title: 'To Delete', body: 'bye', userId: 1 })
    const id = create.body.id
    const del = await request(app).delete(`/api/posts/${id}`)
    expect(del.status).toBe(204)
    const check = await request(app).get(`/api/posts/${id}`)
    expect(check.status).toBe(404)
  })

  it('DELETE /api/posts/:id returns 404 for missing id', async () => {
    const res = await request(app).delete('/api/posts/9999')
    expect(res.status).toBe(404)
  })
})
