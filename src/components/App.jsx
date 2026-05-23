import { useState } from 'react'
import UserList from './UserList'
import PostList from './PostList'

const tabs = ['Users', 'Posts']

export default function App() {
  const [active, setActive] = useState('Users')

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', minHeight: '100vh', background: '#f9fafb' }}>
      <header style={{ background: '#ec4899', color: '#fff', padding: '0 24px' }}>
        <div style={{ maxWidth: 960, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 32, height: 56 }}>
          <span style={{ fontWeight: 700, fontSize: 18 }}>Users &amp; Posts</span>
          <nav style={{ display: 'flex', gap: 4 }}>
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActive(tab)}
                style={{
                  padding: '6px 16px',
                  borderRadius: 6,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 500,
                  background: active === tab ? 'rgba(255,255,255,0.2)' : 'transparent',
                  color: '#fff',
                }}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main style={{ maxWidth: 960, margin: '0 auto', padding: '32px 24px' }}>
        {active === 'Users' ? <UserList /> : <PostList />}
      </main>
    </div>
  )
}
