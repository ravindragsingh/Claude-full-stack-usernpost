import express from 'express'
import cors from 'cors'
import usersRouter from './routes/users.js'
import postsRouter from './routes/posts.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/users', usersRouter)
app.use('/api/posts', postsRouter)

if (process.env.NODE_ENV !== 'test') {
  app.listen(3001, () => {
    console.log('API server running at http://localhost:3001')
  })
}

export default app
