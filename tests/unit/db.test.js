import { users, posts, getNextUserId, getNextPostId } from '../../src/api/db.js'

describe('In-memory data store', () => {
  describe('users seed data', () => {
    it('has at least 3 users', () => {
      expect(users.length).toBeGreaterThanOrEqual(3)
    })

    it('each user has required fields', () => {
      users.forEach(u => {
        expect(u).toHaveProperty('id')
        expect(u).toHaveProperty('name')
        expect(u).toHaveProperty('email')
        expect(u).toHaveProperty('createdAt')
      })
    })

    it('user ids are unique', () => {
      const ids = users.map(u => u.id)
      expect(new Set(ids).size).toBe(ids.length)
    })
  })

  describe('posts seed data', () => {
    it('has at least 4 posts', () => {
      expect(posts.length).toBeGreaterThanOrEqual(4)
    })

    it('each post has required fields', () => {
      posts.forEach(p => {
        expect(p).toHaveProperty('id')
        expect(p).toHaveProperty('title')
        expect(p).toHaveProperty('body')
        expect(p).toHaveProperty('userId')
        expect(p).toHaveProperty('createdAt')
      })
    })
  })

  describe('ID generators', () => {
    it('getNextUserId returns incrementing numbers', () => {
      const a = getNextUserId()
      const b = getNextUserId()
      expect(b).toBe(a + 1)
    })

    it('getNextPostId returns incrementing numbers', () => {
      const a = getNextPostId()
      const b = getNextPostId()
      expect(b).toBe(a + 1)
    })
  })
})
