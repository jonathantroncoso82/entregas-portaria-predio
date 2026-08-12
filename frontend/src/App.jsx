import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/health`)
        setStatus('ok')
        setMessage(`Backend is running: ${response.data.status}`)
      } catch (error) {
        setStatus('error')
        setMessage(`Error connecting to backend: ${error.message}`)
      }
    }

    checkHealth()
  }, [])

  return (
    <div className="App">
      <h1>Nava Flow</h1>
      <p>Status: <strong>{status}</strong></p>
      <p>{message}</p>
    </div>
  )
}

export default App
