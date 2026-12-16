import { useState } from 'react'

export default function PythonDemo() {
  const [text, setText] = useState('hello')
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  async function run() {
    setError('')
    try {
      const res = await fetch(`/api/demo?text=${encodeURIComponent(text)}`)
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const data = await res.json()
      setResult(data.result)
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <section>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={run}>Run Python function</button>
      {result && <p>Python says: {result}</p>}
      {error && <p role="alert">Error: {error}</p>}
    </section>
  )
}