let users = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', createdAt: '2026-01-01T00:00:00Z' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', createdAt: '2026-01-02T00:00:00Z' },
  { id: 3, name: 'Carol White', email: 'carol@example.com', createdAt: '2026-01-03T00:00:00Z' },
]

let posts = [
  { id: 1, title: 'Hello World', body: 'My first post.', userId: 1, createdAt: '2026-01-10T00:00:00Z' },
  { id: 2, title: 'Getting Started', body: 'Tips for beginners.', userId: 1, createdAt: '2026-01-11T00:00:00Z' },
  { id: 3, title: 'Advanced Topics', body: 'Deep dive into the subject.', userId: 2, createdAt: '2026-01-12T00:00:00Z' },
  { id: 4, title: 'Wrap Up', body: 'Final thoughts.', userId: 3, createdAt: '2026-01-13T00:00:00Z' },
]

let nextUserId = 4
let nextPostId = 5

export { users, posts }
export const getNextUserId = () => nextUserId++
export const getNextPostId = () => nextPostId++
