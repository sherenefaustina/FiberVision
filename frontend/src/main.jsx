import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

function CursorFollower() {
  const [pos, setPos] = useState({ x: -100, y: -100 })
  const [ring, setRing] = useState({ x: -100, y: -100 })

  useEffect(() => {
    const onMove = e => {
      setPos({ x: e.clientX, y: e.clientY })
      setTimeout(() => setRing({ x: e.clientX, y: e.clientY }), 80)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  return (
    <>
      <div className="cursor-dot" style={{ left: pos.x, top: pos.y }} />
      <div className="cursor-ring" style={{ left: ring.x, top: ring.y }} />
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CursorFollower />
    <App />
  </StrictMode>
)