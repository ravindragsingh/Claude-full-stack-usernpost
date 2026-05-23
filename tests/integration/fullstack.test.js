import request from 'supertest'
import app from '../../src/api/server.js'

describe('Full CRUD — Users', () => {
  let createdId

  it('creates a user', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ name: 'Integration User', email: 'int@example.com' })
    expect(res.status).toBe(201)
    createdId = res.body.id
  })

  it('reads the user back', async () => {
    const res = await request(app).get(`/api/users/${createdId}`)
    expect(res.status).toBe(200)
    expect(res.body.name).toBe('Integration User')
  })

  it('updates the user', async () => {
    const res = await request(app)
      .put(`/api/users/${createdId}`)
      .send({ name: 'Updated Integration User' })
    expect(res.status).toBe(200)
    expect(res.body.name).toBe('Updated Integration User')
  })

  it('deletes the user', async () => {
    const res = await request(app).delete(`/api/users/${createdId}`)
    expect(res.status).toBe(204)
  })

  it('confirms user is gone (404)', async () => {
    const res = await request(app).get(`/api/users/${createdId}`)
    expect(res.status).toBe(404)
  })
})

describe('Full CRUD — Posts', () => {
  let createdId

  it('creates a post', async () => {
    const res = await request(app)
      .post('/api/posts')
      .send({ title: 'Integration Post', body: 'Integration body', userId: 1 })
    expect(res.status).toBe(201)
    createdId = res.body.id
  })

  it('reads the post back', async () => {
    const res = await request(app).get(`/api/posts/${createdId}`)
    expect(res.status).toBe(200)
    expect(res.body.title).toBe('Integration Post')
  })

  it('updates the post', async () => {
    const res = await request(app)
      .put(`/api/posts/${createdId}`)
      .send({ title: 'Updated Integration Post' })
    expect(res.status).toBe(200)
    expect(res.body.title).toBe('Updated Integration Post')
  })

  it('deletes the post', async () => {
    const res = await request(app).delete(`/api/posts/${createdId}`)
    expect(res.status).toBe(204)
  })

  it('confirms post is gone (404)', async () => {
    const res = await request(app).get(`/api/posts/${createdId}`)
    expect(res.status).toBe(404)
  })
})

describe('userId filter', () => {
  it('GET /api/posts?userId=X returns only that user posts', async () => {
    await request(app).post('/api/posts').send({ title: 'Filter Test', body: 'body', userId: 99 })
    const res = await request(app).get('/api/posts?userId=99')
    expect(res.status).toBe(200)
    expect(res.body.length).toBeGreaterThanOrEqual(1)
    expect(res.body.every(p => p.userId === 99)).toBe(true)
  })
})

describe('Error cases', () => {
  it('GET /api/users/9999 → 404', async () => {
    expect((await request(app).get('/api/users/9999')).status).toBe(404)
  })

  it('PUT /api/users/9999 → 404', async () => {
    expect((await request(app).put('/api/users/9999').send({ name: 'x' })).status).toBe(404)
  })

  it('DELETE /api/users/9999 → 404', async () => {
    expect((await request(app).delete('/api/users/9999')).status).toBe(404)
  })

  it('GET /api/posts/9999 → 404', async () => {
    expect((await request(app).get('/api/posts/9999')).status).toBe(404)
  })

  it('POST /api/users with missing email → 400', async () => {
    expect((await request(app).post('/api/users').send({ name: 'x' })).status).toBe(400)
  })

  it('POST /api/posts with missing fields → 400', async () => {
    expect((await request(app).post('/api/posts').send({ title: 'x' })).status).toBe(400)
  })
})
