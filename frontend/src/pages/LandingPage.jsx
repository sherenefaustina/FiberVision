import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

function Particle({ style }) {
  return <div style={{
    position: 'absolute', borderRadius: '50%',
    background: 'radial-gradient(circle, #00ff88, transparent)',
    pointerEvents: 'none', ...style
  }} />
}

export default function LandingPage() {
  const navigate = useNavigate()
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const howItWorksRef = useRef(null)

  useEffect(() => {
    const handleMouse = e => setMouse({ x: e.clientX, y: e.clientY })
    window.addEventListener('mousemove', handleMouse)
    return () => window.removeEventListener('mousemove', handleMouse)
  }, [])

  const scrollToHowItWorks = () => {
    howItWorksRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const steps = [
    {
      icon: '⚙️',
      title: 'Configure Inputs',
      desc: 'Select fiber type, set wavelength, length, bend radius, and refractive indices using the intuitive simulation form.',
    },
    {
      icon: '⚡',
      title: 'Run Simulation',
      desc: 'Our backend engine applies physics-based formulas — Rayleigh scattering, absorption models, and macro-bending equations.',
    },
    {
      icon: '📊',
      title: 'Analyze Results',
      desc: 'Visualize signal degradation through interactive bar, line, and pie charts showing every loss component clearly.',
    },
    {
      icon: '🔁',
      title: 'Compare & Export',
      desc: 'Reset and re-run with different parameters to compare fiber types and wavelengths side by side.',
    },
  ]

  const lossTypes = [
    { name: 'Absorption Loss',    color: '#00ff88', desc: 'Energy absorbed by fiber material, wavelength-dependent.' },
    { name: 'Scattering Loss',    color: '#f59e0b', desc: 'Rayleigh scattering from microscopic density fluctuations.' },
    { name: 'Bending Loss',       color: '#34d399', desc: 'Light leakage at bends below critical radius threshold.' },
    { name: 'Core-Cladding Loss', color: '#fb923c', desc: 'Loss from refractive index mismatch at fiber boundary.' },
  ]

  return (
    <div style={{ background: '#050f0a', overflowX: 'hidden' }}>

      {/* ── HERO SECTION ─────────────────────────── */}
      <section className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
        style={{ background: 'radial-gradient(ellipse at 50% 40%, #0a1f14 0%, #050f0a 65%)', paddingTop: '80px' }}>

        {/* Grid */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(0,255,136,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,136,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }} />

        {/* Scan line */}
        <div style={{
          position: 'absolute', left: 0, right: 0, height: '2px',
          background: 'linear-gradient(90deg, transparent, rgba(0,255,136,0.3), transparent)',
          animation: 'scan 6s linear infinite', pointerEvents: 'none',
        }} />

        {/* Orbs */}
        <Particle style={{ width: 300, height: 300, top: '10%', left: '5%', opacity: 0.06, animation: 'float 7s ease-in-out infinite' }} />
        <Particle style={{ width: 200, height: 200, bottom: '10%', right: '8%', opacity: 0.05, animation: 'float 9s ease-in-out infinite reverse', background: 'radial-gradient(circle, #f59e0b, transparent)' }} />

        {/* Rotating rings */}
        <div style={{ position: 'absolute', right: '8%', top: '20%', width: 180, height: 180, opacity: 0.08 }}>
          <div className="spin-slow" style={{ position: 'absolute', inset: 0, border: '1px solid #00ff88', borderRadius: '50%', borderTopColor: 'transparent' }} />
          <div className="spin-rev" style={{ position: 'absolute', inset: 16, border: '1px solid #f59e0b', borderRadius: '50%', borderBottomColor: 'transparent' }} />
          <div className="spin-slow" style={{ position: 'absolute', inset: 32, border: '1px solid #00ff88', borderRadius: '50%', borderLeftColor: 'transparent' }} />
        </div>

        {/* Mouse glow */}
        <div style={{
          position: 'fixed', width: 400, height: 400, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,255,136,0.04), transparent 70%)',
          left: mouse.x, top: mouse.y, transform: 'translate(-50%,-50%)',
          pointerEvents: 'none', transition: 'left 0.3s ease, top 0.3s ease',
        }} />

        {/* Hero content */}
        <div className="relative z-10 text-center px-6 max-w-5xl">

          {/* Badge — now properly spaced below navbar */}
          <div className="fade-up delay-1 inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8"
            style={{ border: '1px solid rgba(0,255,136,0.2)', background: 'rgba(0,255,136,0.05)' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00ff88', display: 'inline-block', boxShadow: '0 0 8px #00ff88' }} />
            <span className="font-mono text-xs tracking-widest uppercase" style={{ color: 'rgba(0,255,136,0.7)' }}>
              Optical Fiber Loss Analysis Tool
            </span>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00ff88', display: 'inline-block', boxShadow: '0 0 8px #00ff88' }} />
          </div>

          {/* FIBERVISION — one line */}
          <h1 className="font-display font-black fade-up delay-2"
            style={{
              fontSize: 'clamp(3.5rem, 11vw, 9rem)',
              lineHeight: 1,
              marginBottom: '1rem',
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
            }}>
            <span className="shimmer-text">FIBER</span>
            <span style={{ color: '#d1fae5', WebkitTextStroke: '1px rgba(0,255,136,0.25)' }}>VISION</span>
          </h1>

          {/* Subtitle — different font, different size */}
          <p className="fade-up delay-3"
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontWeight: 300,
              fontStyle: 'italic',
              fontSize: 'clamp(0.95rem, 2.2vw, 1.25rem)',
              color: '#4b7a5e',
              letterSpacing: '0.04em',
              marginBottom: '2.5rem',
              lineHeight: 1.5,
            }}>
            Simulation and Analysis of Losses in<br />
            <span style={{ color: '#f59e0b', fontStyle: 'normal', fontWeight: 500, fontFamily: "'JetBrains Mono', monospace", fontSize: '0.9em' }}>
              Optical Fiber Communication Systems
            </span>
          </p>

          {/* Description */}
          <p className="font-body fade-up delay-3"
            style={{ fontSize: '1rem', color: '#2d5a3d', maxWidth: 480, margin: '0 auto 2.5rem', lineHeight: 1.8 }}>
            Analyze absorption, scattering, bending & core-cladding losses with real-time visual feedback.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center fade-up delay-4">
            <button className="btn-primary" onClick={() => navigate('/simulator')}>
              ⚡ START SIMULATION
            </button>
            <button className="btn-outline" onClick={scrollToHowItWorks}>
              ◎ HOW IT WORKS
            </button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-4 max-w-md mx-auto">
            {[
              { val: '4',         label: 'Loss Types'  },
              { val: 'Real-Time', label: 'Analysis'    },
              { val: '3',         label: 'Chart Views' },
            ].map(({ val, label }, i) => (
              <div key={label} className={`glass-card p-4 text-center fade-up delay-${i + 4}`}>
                <div className="font-display font-bold" style={{ fontSize: '1.3rem', color: '#00ff88' }}>{val}</div>
                <div className="font-mono text-xs mt-1 uppercase tracking-widest" style={{ color: '#2d5a3d' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Scroll hint */}
          <div className="fade-up delay-6 mt-10 flex flex-col items-center gap-2 cursor-pointer"
            onClick={scrollToHowItWorks}>
            <span className="font-mono text-xs tracking-widest" style={{ color: '#1a3d28' }}>SCROLL DOWN</span>
            <div style={{
              width: 20, height: 32, border: '1px solid rgba(0,255,136,0.2)', borderRadius: 10,
              display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '4px 0',
            }}>
              <div style={{
                width: 4, height: 8, borderRadius: 2, background: '#00ff88',
                animation: 'float 1.5s ease-in-out infinite',
                boxShadow: '0 0 6px #00ff88',
              }} />
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS SECTION ─────────────────── */}
      <section ref={howItWorksRef} style={{ background: '#050f0a', padding: '100px 24px' }}>

        {/* Section header */}
        <div className="text-center mb-16 fade-up">
          <p className="font-mono text-xs tracking-widest uppercase mb-3" style={{ color: 'rgba(0,255,136,0.4)' }}>
            ◈ The Process ◈
          </p>
          <h2 className="font-display font-black" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', color: '#d1fae5' }}>
            HOW IT <span className="shimmer-text">WORKS</span>
          </h2>
          <div style={{ width: 80, height: 2, background: 'linear-gradient(90deg, transparent, #00ff88, transparent)', margin: '1rem auto 0' }} />
        </div>

        {/* Steps grid */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {steps.map((step, i) => (
            <div key={i} className="glass-card p-6 fade-up" style={{ animationDelay: `${i * 0.1}s` }}>
              {/* Step number */}
              <div className="flex items-center gap-3 mb-4">
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  border: '1px solid rgba(0,255,136,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'JetBrains Mono', fontSize: '0.75rem', color: '#00ff88',
                  background: 'rgba(0,255,136,0.05)',
                }}>
                  {String(i + 1).padStart(2, '0')}
                </div>
                <span style={{ fontSize: '1.4rem' }}>{step.icon}</span>
              </div>
              <h3 className="font-display text-sm font-bold mb-3 tracking-wide" style={{ color: '#d1fae5' }}>
                {step.title}
              </h3>
              <p className="font-body text-sm leading-relaxed" style={{ color: '#2d5a3d' }}>
                {step.desc}
              </p>
              {/* Connector arrow (not on last) */}
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute" style={{
                  right: -16, top: '50%', transform: 'translateY(-50%)',
                  color: '#00ff8833', fontSize: '1.2rem',
                }}>→</div>
              )}
            </div>
          ))}
        </div>

        {/* Loss types explained */}
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h3 className="font-display font-bold text-xl tracking-widest" style={{ color: '#d1fae5' }}>
              LOSS TYPES <span style={{ color: '#f59e0b' }}>EXPLAINED</span>
            </h3>
            <div style={{ width: 60, height: 1, background: 'linear-gradient(90deg, transparent, #f59e0b, transparent)', margin: '0.75rem auto 0' }} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {lossTypes.map((lt, i) => (
              <div key={i} className="glass-card p-5 flex items-start gap-4 fade-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div style={{
                  width: 10, height: 10, borderRadius: '50%', marginTop: 5, flexShrink: 0,
                  background: lt.color, boxShadow: `0 0 10px ${lt.color}88`,
                }} />
                <div>
                  <p className="font-display text-xs font-bold tracking-widest mb-1" style={{ color: lt.color }}>
                    {lt.name}
                  </p>
                  <p className="font-body text-sm leading-relaxed" style={{ color: '#2d5a3d' }}>
                    {lt.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <p className="font-mono text-xs tracking-widest uppercase mb-6" style={{ color: '#2d5a3d' }}>
            Ready to simulate?
          </p>
          <button className="btn-primary" onClick={() => navigate('/simulator')}>
            ⚡ OPEN SIMULATOR
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(0,255,136,0.08)', padding: '24px', textAlign: 'center' }}>
        <p className="font-mono text-xs tracking-widest" style={{ color: '#1a3d28' }}>
          FIBERVISION © 2026 — Optical Fiber Loss Simulator
        </p>
      </footer>

    </div>
  )
}