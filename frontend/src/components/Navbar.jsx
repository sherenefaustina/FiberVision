import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'

export default function Navbar() {
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setTimeout(() => setVisible(true), 100)
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 transition-all duration-500"
      style={{
        background: scrolled ? 'rgba(5,15,10,0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(0,255,136,0.1)' : '1px solid transparent',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(-20px)',
        transition: 'opacity 0.6s ease, transform 0.6s ease, background 0.4s ease',
      }}>

      {/* Logo */}
      <Link to="/" style={{ textDecoration: 'none' }}>
        <span className="font-display text-xl font-black tracking-widest flex items-center gap-2">
          <span style={{
            display: 'inline-block',
            width: 8, height: 8,
            borderRadius: '50%',
            background: '#00ff88',
            boxShadow: '0 0 12px #00ff88',
            animation: 'glowPulse 2s ease-in-out infinite'
          }} />
          <span style={{ color: '#00ff88' }}>FIBER</span>
          <span style={{ color: '#f59e0b' }}>VISION</span>
        </span>
      </Link>

      {/* Nav links */}
      <div className="flex gap-8 items-center">
        {[['/', 'Home'], ['/simulator', 'Simulator']].map(([path, label]) => (
          <Link key={path} to={path} style={{ textDecoration: 'none' }}>
            <span className="font-mono text-xs tracking-widest uppercase relative"
              style={{
                color: location.pathname === path ? '#00ff88' : '#4b7a5e',
                transition: 'color 0.3s',
              }}>
              {label}
              {location.pathname === path && (
                <span style={{
                  position: 'absolute', bottom: -4, left: 0, right: 0, height: 1,
                  background: 'linear-gradient(90deg, transparent, #00ff88, transparent)',
                  animation: 'fadeIn 0.4s ease forwards',
                }} />
              )}
            </span>
          </Link>
        ))}

        <Link to="/simulator" style={{ textDecoration: 'none' }}>
          <button className="btn-primary" style={{ padding: '0.5rem 1.2rem', fontSize: '0.65rem' }}>
            ⚡ Simulate
          </button>
        </Link>
      </div>
    </nav>
  )
}