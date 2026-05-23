import { Router } from 'express'
import { posts, getNextPostId } from '../db.js'

const router = Router()

router.get('/', (req, res) => {
  const { userId } = req.query
  const result = userId ? posts.filter(p => p.userId === Number(userId)) : posts
  res.json(result)
})

router.post('/', (req, res) => {
  const { title, body, userId } = req.body
  if (!title || !body || !userId) {
    return res.status(400).json({ error: 'title, body, and userId are required' })
  }
  const post = { id: getNextPostId(), title, body, userId: Number(userId), createdAt: new Date().toISOString() }
  posts.push(post)
  res.status(201).json(post)
})

router.get('/:id', (req, res) => {
  const post = posts.find(p => p.id === Number(req.params.id))
  if (!post) return res.status(404).json({ error: 'Post not found' })
  res.json(post)
})

router.put('/:id', (req, res) => {
  const idx = posts.findIndex(p => p.id === Number(req.params.id))
  if (idx === -1) return res.status(404).json({ error: 'Post not found' })
  posts[idx] = { ...posts[idx], ...req.body, id: posts[idx].id }
  res.json(posts[idx])
})

router.delete('/:id', (req, res) => {
  const idx = posts.findIndex(p => p.id === Number(req.params.id))
  if (idx === -1) return res.status(404).json({ error: 'Post not found' })
  posts.splice(idx, 1)
  res.status(204).send()
})

export default router
