import { useState, useEffect } from 'react'

export default function PostList() {
  const [posts, setPosts] = useState([])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [userId, setUserId] = useState('')
  const [error, setError] = useState(null)

  const fetchPosts = () =>
    fetch('/api/posts').then(r => r.json()).then(setPosts)

  useEffect(() => { fetchPosts() }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setError(null)
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, body, userId: Number(userId) }),
    })
    if (!res.ok) { setError('Failed to create post'); return }
    setTitle('')
    setBody('')
    setUserId('')
    fetchPosts()
  }

  const handleDelete = async (id) => {
    await fetch(`/api/posts/${id}`, { method: 'DELETE' })
    fetchPosts()
  }

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Posts</h2>
      <form onSubmit={handleAdd} style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        <input
          placeholder="Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
          style={inputStyle}
        />
        <textarea
          placeholder="Body"
          value={body}
          onChange={e => setBody(e.target.value)}
          required
          rows={1}
          style={{ ...inputStyle, resize: 'none' }}
        />
        <input
          placeholder="User ID"
          type="number"
          value={userId}
          onChange={e => setUserId(e.target.value)}
          required
          style={{ ...inputStyle, width: 90 }}
        />
        <button type="submit" style={btnStyle}>Add Post</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
        {posts.map(p => (
          <div key={p.id} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>{p.title}</h3>
              <button onClick={() => handleDelete(p.id)} style={deleteBtnStyle}>Delete</button>
            </div>
            <p style={{ margin: '8px 0', color: '#4b5563', fontSize: 14 }}>{p.body}</p>
            <p style={{ margin: 0, fontSize: 12, color: '#9ca3af' }}>
              User #{p.userId} · {new Date(p.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

const inputStyle = { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14 }
const btnStyle = { padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14 }
const deleteBtnStyle = { padding: '4px 10px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }
const cardStyle = { border: '1px solid #e5e7eb', borderRadius: 8, padding: 16, background: '#fff' }
