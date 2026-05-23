import { Router } from 'express'
import { users, getNextUserId } from '../db.js'

const router = Router()

router.get('/', (req, res) => {
  res.json(users)
})

router.post('/', (req, res) => {
  const { name, email } = req.body
  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' })
  }
  const user = { id: getNextUserId(), name, email, createdAt: new Date().toISOString() }
  users.push(user)
  res.status(201).json(user)
})

router.get('/:id', (req, res) => {
  const user = users.find(u => u.id === Number(req.params.id))
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json(user)
})

router.put('/:id', (req, res) => {
  const idx = users.findIndex(u => u.id === Number(req.params.id))
  if (idx === -1) return res.status(404).json({ error: 'User not found' })
  users[idx] = { ...users[idx], ...req.body, id: users[idx].id }
  res.json(users[idx])
})

router.delete('/:id', (req, res) => {
  const idx = users.findIndex(u => u.id === Number(req.params.id))
  if (idx === -1) return res.status(404).json({ error: 'User not found' })
  users.splice(idx, 1)
  res.status(204).send()
})

export default router
