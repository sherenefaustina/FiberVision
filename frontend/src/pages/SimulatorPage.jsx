import { useState } from 'react'
import SimulationForm from '../components/SimulationForm'
import ResultCharts from '../components/ResultCharts'
import FiberVisualizer from '../components/FiberVisualizer'
import FiberViewer3D from '../components/FiberViewer3D'

export default function SimulatorPage() {
  const [result,    setResult]    = useState(null)
  const [fiberType, setFiberType] = useState('singlemode')

  const handleResult = (data, type) => {
    setResult(data)
    if (type) setFiberType(type)
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-6 relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 20% 10%, #0a1f14 0%, #050f0a 60%)' }}>

      {/* Background grid */}
      <div className="absolute inset-0 opacity-30" style={{
        backgroundImage: 'linear-gradient(rgba(0,255,136,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,136,0.03) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }} />

      {/* Amber glow */}
      <div style={{
        position: 'absolute', bottom: 0, right: 0,
        width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(245,158,11,0.06), transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div className="max-w-6xl mx-auto relative z-10">

        {/* Header */}
        <div className="text-center mb-10 fade-up">
          <p className="font-mono text-xs tracking-widest uppercase mb-3"
            style={{ color: 'rgba(0,255,136,0.4)' }}>
            ◈ Optical Fiber Analysis ◈
          </p>
          <h1 className="font-display font-black"
            style={{ fontSize: 'clamp(1.8rem, 5vw, 3rem)', color: '#d1fae5' }}>
            LOSS <span className="shimmer-text">SIMULATOR</span>
          </h1>
          <div style={{
            width: 60, height: 2,
            background: 'linear-gradient(90deg, transparent, #00ff88, transparent)',
            margin: '1rem auto 0',
          }} />
        </div>

        {/* ── ROW 1: Form + Charts ── */}
        <div className="flex flex-col lg:flex-row gap-8 items-start justify-center mb-8">

          {/* Form */}
          <div className="w-full lg:w-auto lg:min-w-[380px] slide-left"
            style={{ animationDelay: '0.1s' }}>
            <SimulationForm onResult={handleResult} />
          </div>

          {/* Charts or placeholder */}
          <div className="w-full lg:flex-1 slide-right" style={{ animationDelay: '0.2s' }}>
            {result ? (
              <ResultCharts result={result} />
            ) : (
              <div className="glass-card flex flex-col items-center justify-center text-center"
                style={{ minHeight: 320, padding: '3rem' }}>
                <div style={{ position: 'relative', width: 80, height: 80, marginBottom: '1.5rem' }}>
                  <div className="spin-slow" style={{
                    position: 'absolute', inset: 0,
                    border: '1px solid rgba(0,255,136,0.2)',
                    borderRadius: '50%', borderTopColor: '#00ff88',
                  }} />
                  <div className="spin-rev" style={{
                    position: 'absolute', inset: 12,
                    border: '1px solid rgba(245,158,11,0.2)',
                    borderRadius: '50%', borderBottomColor: '#f59e0b',
                  }} />
                  <div style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-mono)', fontSize: '1.2rem', color: '#1a3d28',
                  }}>⚡</div>
                </div>
                <p className="font-display text-sm font-bold tracking-widest"
                  style={{ color: '#1a3d28' }}>AWAITING SIMULATION</p>
                <p className="font-mono text-xs mt-2" style={{ color: '#122418' }}>
                  Configure inputs and run to see results
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── ROW 2: 2D Fiber Visualizer — only after simulation ── */}
        {result && (
          <div className="w-full mb-8 fade-up" style={{ animationDelay: '0.3s' }}>
            <FiberVisualizer result={result} fiberType={fiberType} />
          </div>
        )}

        {/* ── ROW 3: 3D Fiber Viewer — ALWAYS visible ── */}
        <div className="w-full fade-up" style={{ animationDelay: '0.4s' }}>
          <FiberViewer3D fiberType={fiberType} />
        </div>

      </div>
    </div>
  )
}