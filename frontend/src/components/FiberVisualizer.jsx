import { useEffect, useRef, useState } from 'react'

const FIBER_COLORS = {
  singlemode:   { core: '#00ff88', cladding: '#0a3d20', pulse: '#00ffaa', label: 'Single Mode' },
  multimode:    { core: '#f59e0b', cladding: '#3d2800', pulse: '#fbbf24', label: 'Multi Mode'  },
  step_index:   { core: '#38bdf8', cladding: '#0c2d3d', pulse: '#7dd3fc', label: 'Step Index'  },
  graded_index: { core: '#a78bfa', cladding: '#2d1f4a', pulse: '#c4b5fd', label: 'Graded Index'},
  pof:          { core: '#fb923c', cladding: '#3d1a00', pulse: '#fdba74', label: 'POF'         },
  pcf:          { core: '#34d399', cladding: '#052e1a', pulse: '#6ee7b7', label: 'PCF'         },
  dsf:          { core: '#f472b6', cladding: '#3d0f28', pulse: '#f9a8d4', label: 'DSF'         },
}

function useAnimationFrame(callback) {
  const cbRef = useRef(callback)
  const rafRef = useRef(null)
  useEffect(() => { cbRef.current = callback }, [callback])
  useEffect(() => {
    const loop = (time) => { cbRef.current(time); rafRef.current = requestAnimationFrame(loop) }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])
}

export default function FiberVisualizer({ result, fiberType }) {
  const canvasRef = useRef(null)
  const timeRef   = useRef(0)
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed]     = useState(1)
  const playingRef = useRef(true)
  const speedRef   = useRef(1)

  useEffect(() => { playingRef.current = playing }, [playing])
  useEffect(() => { speedRef.current = speed },     [speed])

  const colors = FIBER_COLORS[fiberType] || FIBER_COLORS.singlemode

  // Compute loss-based opacity decay along the fiber
  const totalLoss   = result?.total || 0
  const absorption  = result?.absorption || 0
  const scattering  = result?.scattering || 0
  const bending     = result?.bending    || 0

  useAnimationFrame((timestamp) => {
    if (!playingRef.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx    = canvas.getContext('2d')
    const W      = canvas.width
    const H      = canvas.height

    timeRef.current += 0.012 * speedRef.current

    ctx.clearRect(0, 0, W, H)

    // ── BACKGROUND ──────────────────────────────
    ctx.fillStyle = '#050f0a'
    ctx.fillRect(0, 0, W, H)

    // Subtle grid
    ctx.strokeStyle = 'rgba(0,255,136,0.04)'
    ctx.lineWidth = 1
    for (let x = 0; x < W; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke()
    }
    for (let y = 0; y < H; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
    }

    const fiberY    = H / 2
    const fiberX0   = 60
    const fiberX1   = W - 60
    const fiberW    = fiberX1 - fiberX0
    const coreH     = fiberType === 'singlemode' ? 6 : fiberType === 'pof' ? 28 : 18
    const claddingH = coreH + 20

    // ── CLADDING ─────────────────────────────────
    const claddingGrad = ctx.createLinearGradient(0, fiberY - claddingH, 0, fiberY + claddingH)
    claddingGrad.addColorStop(0, 'transparent')
    claddingGrad.addColorStop(0.15, colors.cladding)
    claddingGrad.addColorStop(0.85, colors.cladding)
    claddingGrad.addColorStop(1, 'transparent')
    ctx.fillStyle = claddingGrad
    ctx.beginPath()
    ctx.roundRect(fiberX0, fiberY - claddingH, fiberW, claddingH * 2, 8)
    ctx.fill()

    // Cladding border
    ctx.strokeStyle = `${colors.core}22`
    ctx.lineWidth = 0.5
    ctx.stroke()

    // ── CORE ─────────────────────────────────────
    // Graded index: draw gradient refractive profile
    if (fiberType === 'graded_index') {
      for (let i = coreH; i >= 0; i--) {
        const ratio   = 1 - (i / coreH) ** 2
        const alpha   = ratio * 0.5
        const grad    = ctx.createLinearGradient(fiberX0, 0, fiberX1, 0)
        grad.addColorStop(0,   `${colors.core}${Math.floor(alpha * 50).toString(16).padStart(2,'0')}`)
        grad.addColorStop(0.5, `${colors.core}${Math.floor(alpha * 255).toString(16).padStart(2,'0')}`)
        grad.addColorStop(1,   `${colors.core}00`)
        ctx.fillStyle = grad
        ctx.fillRect(fiberX0, fiberY - i, fiberW, i * 2)
      }
    }

    // Core fill (solid for most, gradient for graded already done)
    if (fiberType !== 'graded_index') {
      const coreGrad = ctx.createLinearGradient(fiberX0, 0, fiberX1, 0)
      coreGrad.addColorStop(0,   `${colors.core}cc`)
      coreGrad.addColorStop(0.7, `${colors.core}66`)
      coreGrad.addColorStop(1,   `${colors.core}11`)
      ctx.fillStyle = coreGrad
      ctx.beginPath()
      ctx.roundRect(fiberX0, fiberY - coreH, fiberW, coreH * 2, 4)
      ctx.fill()
    }

    // ── SIGNAL DECAY OVERLAY ──────────────────────
    // Red tinted fade showing loss region
    if (totalLoss > 0) {
      const lossGrad = ctx.createLinearGradient(fiberX0, 0, fiberX1, 0)
      const lossStart = Math.min(0.35, 1 - (1 / (1 + totalLoss * 0.08)))
      lossGrad.addColorStop(0,         'transparent')
      lossGrad.addColorStop(lossStart, 'transparent')
      lossGrad.addColorStop(1,         'rgba(255,60,60,0.18)')
      ctx.fillStyle = lossGrad
      ctx.beginPath()
      ctx.roundRect(fiberX0, fiberY - coreH, fiberW, coreH * 2, 4)
      ctx.fill()
    }

    // ── LIGHT PULSES ──────────────────────────────
    const numPulses = fiberType === 'multimode' ? 4 : 2
    for (let p = 0; p < numPulses; p++) {
      const phase    = (timeRef.current + p * (1 / numPulses)) % 1
      const px       = fiberX0 + phase * fiberW
      // Signal decays exponentially with loss
      const strength = Math.exp(-totalLoss * 0.04 * phase)
      const alpha    = strength

      if (alpha < 0.02) continue

      // Multimode: rays at angles; singlemode: straight
      let yOffset = 0
      if (fiberType === 'multimode' || fiberType === 'step_index') {
        yOffset = Math.sin(phase * Math.PI * 8 + p * Math.PI) * (coreH * 0.55)
      } else if (fiberType === 'graded_index') {
        yOffset = Math.sin(phase * Math.PI * 6 + p * 0.8) * (coreH * 0.35)
      }

      // Pulse glow
      const pulseGrad = ctx.createRadialGradient(px, fiberY + yOffset, 0, px, fiberY + yOffset, 22)
      pulseGrad.addColorStop(0,   `${colors.pulse}${Math.floor(alpha * 255).toString(16).padStart(2,'0')}`)
      pulseGrad.addColorStop(0.4, `${colors.pulse}${Math.floor(alpha * 120).toString(16).padStart(2,'0')}`)
      pulseGrad.addColorStop(1,   `${colors.pulse}00`)
      ctx.fillStyle = pulseGrad
      ctx.beginPath()
      ctx.arc(px, fiberY + yOffset, 22, 0, Math.PI * 2)
      ctx.fill()

      // Pulse core dot
      ctx.fillStyle = `rgba(255,255,255,${alpha * 0.9})`
      ctx.beginPath()
      ctx.arc(px, fiberY + yOffset, 3, 0, Math.PI * 2)
      ctx.fill()
    }

    // ── SCATTERING PARTICLES ──────────────────────
    if (scattering > 0.5) {
      const numParticles = Math.floor(scattering * 2)
      for (let i = 0; i < numParticles; i++) {
        const seed  = i * 137.5 + timeRef.current * 40
        const spx   = fiberX0 + ((seed * 73) % fiberW)
        const angle = (seed * 0.37) * Math.PI * 2
        const dist  = ((seed * 0.13) % 1) * 14 + 6
        const spxD  = spx + Math.cos(angle) * dist
        const spyD  = fiberY + Math.sin(angle) * dist
        const alpha = Math.min(0.6, scattering * 0.08) * (0.5 + Math.sin(timeRef.current * 3 + i) * 0.5)
        ctx.fillStyle = `rgba(255,220,100,${alpha})`
        ctx.beginPath()
        ctx.arc(spxD, spyD, 1.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // ── ABSORPTION HEAT MARKERS ───────────────────
    if (absorption > 1) {
      const numHeat = Math.floor(absorption * 1.5)
      for (let i = 0; i < numHeat; i++) {
        const hx    = fiberX0 + fiberW * (0.2 + (i / numHeat) * 0.7)
        const pulse = Math.sin(timeRef.current * 2 + i * 0.7) * 0.5 + 0.5
        const alpha = Math.min(0.4, absorption * 0.04) * pulse
        ctx.strokeStyle = `rgba(255,100,50,${alpha})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(hx, fiberY - coreH - 8)
        ctx.bezierCurveTo(hx - 3, fiberY - coreH - 16, hx + 3, fiberY - coreH - 20, hx, fiberY - coreH - 28)
        ctx.stroke()
      }
    }

    // ── BENDING DISTORTION ────────────────────────
    if (bending > 0.5) {
      const bendX  = fiberX0 + fiberW * 0.55
      const bendAmt = Math.min(bending * 2.5, 22)
      ctx.strokeStyle = `rgba(255,150,50,${Math.min(0.5, bending * 0.12)})`
      ctx.lineWidth = 0.5
      ctx.setLineDash([3, 4])
      ctx.beginPath()
      ctx.moveTo(bendX - 20, fiberY - claddingH - 4)
      ctx.lineTo(bendX - 20, fiberY + claddingH + 4)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(bendX + 20, fiberY - claddingH - 4)
      ctx.lineTo(bendX + 20, fiberY + claddingH + 4)
      ctx.stroke()
      ctx.setLineDash([])
    }

    // ── LOSS MARKERS (dB ticks along fiber) ───────
    ctx.fillStyle = 'rgba(0,255,136,0.5)'
    ctx.font = '10px JetBrains Mono, monospace'
    ctx.textAlign = 'center'
    const ticks = [0, 0.25, 0.5, 0.75, 1.0]
    ticks.forEach(t => {
      const tx     = fiberX0 + t * fiberW
      const lossAt = (totalLoss * t).toFixed(1)
      ctx.fillStyle = `rgba(0,255,136,${0.3 + t * 0.1})`
      ctx.beginPath()
      ctx.moveTo(tx, fiberY + claddingH + 4)
      ctx.lineTo(tx, fiberY + claddingH + 10)
      ctx.stroke()
      ctx.fillStyle = `rgba(0,255,136,${0.25 + t * 0.15})`
      ctx.fillText(`${lossAt}dB`, tx, fiberY + claddingH + 22)
    })

    // ── FIBER LABEL ───────────────────────────────
    ctx.textAlign  = 'left'
    ctx.fillStyle  = colors.core + 'cc'
    ctx.font       = 'bold 11px JetBrains Mono, monospace'
    ctx.fillText(colors.label.toUpperCase(), fiberX0, fiberY - claddingH - 14)

    // Input arrow
    ctx.strokeStyle = colors.core + '88'
    ctx.lineWidth   = 1.5
    ctx.beginPath()
    ctx.moveTo(20, fiberY)
    ctx.lineTo(fiberX0 - 4, fiberY)
    ctx.stroke()
    ctx.fillStyle = colors.core + '88'
    ctx.beginPath()
    ctx.moveTo(fiberX0 + 4, fiberY)
    ctx.lineTo(fiberX0 - 8, fiberY - 5)
    ctx.lineTo(fiberX0 - 8, fiberY + 5)
    ctx.fill()

    // Strength bars (input vs output)
    const inputStr  = 1.0
    const outputStr = Math.exp(-totalLoss * 0.04)
    const barH      = 40

    // Input bar
    ctx.fillStyle = `${colors.core}33`
    ctx.fillRect(22, fiberY - barH / 2, 16, barH)
    ctx.fillStyle = colors.core
    ctx.fillRect(22, fiberY + barH / 2 - barH * inputStr, 16, barH * inputStr)
    ctx.fillStyle = colors.core + 'aa'
    ctx.font      = '9px JetBrains Mono'
    ctx.textAlign = 'center'
    ctx.fillText('IN', 30, fiberY + barH / 2 + 14)

    // Output bar
    const outBarX = fiberX1 + 22
    ctx.fillStyle = `rgba(255,60,60,0.15)`
    ctx.fillRect(outBarX, fiberY - barH / 2, 16, barH)
    ctx.fillStyle = totalLoss > 5 ? '#ff4444' : totalLoss > 2 ? '#f59e0b' : colors.core
    ctx.fillRect(outBarX, fiberY + barH / 2 - barH * outputStr, 16, barH * outputStr)
    ctx.fillStyle = 'rgba(255,255,255,0.4)'
    ctx.font      = '9px JetBrains Mono'
    ctx.fillText('OUT', outBarX + 8, fiberY + barH / 2 + 14)
    ctx.fillText(`${(outputStr * 100).toFixed(0)}%`, outBarX + 8, fiberY + barH / 2 + 26)
  })

  return (
    <div className="glass-card p-5" style={{ animation: 'fadeUp 0.5s ease forwards' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div style={{ width: 3, height: 24, background: 'linear-gradient(180deg, #00ff88, #f59e0b)', borderRadius: 2 }} />
          <h3 className="font-display text-sm font-bold tracking-widest" style={{ color: '#00ff88' }}>
            FIBER VISUALIZER
          </h3>
        </div>

        {/* Legend */}
        <div className="flex gap-4 font-mono text-xs" style={{ color: '#2d5a3d' }}>
          <span className="flex items-center gap-1">
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: colors.core, display: 'inline-block', boxShadow: `0 0 6px ${colors.core}` }} />
            Light pulse
          </span>
          {scattering > 0.5 && (
            <span className="flex items-center gap-1">
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#fbbf24', display: 'inline-block' }} />
              Scatter
            </span>
          )}
          {absorption > 1 && (
            <span className="flex items-center gap-1">
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f87171', display: 'inline-block' }} />
              Absorption
            </span>
          )}
        </div>
      </div>

      {/* Canvas */}
      <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(0,255,136,0.1)' }}>
        <canvas
          ref={canvasRef}
          width={760}
          height={160}
          style={{ width: '100%', height: 'auto', display: 'block' }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 mt-4 flex-wrap">
        <button
          onClick={() => setPlaying(p => !p)}
          className="font-mono text-xs uppercase tracking-widest px-4 py-2 rounded-lg transition-all"
          style={{
            background: playing ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${playing ? 'rgba(0,255,136,0.3)' : 'rgba(255,255,255,0.1)'}`,
            color: playing ? '#00ff88' : '#4b7a5e',
          }}>
          {playing ? '⏸ Pause' : '▶ Play'}
        </button>

        <div className="flex items-center gap-2 flex-1">
          <span className="font-mono text-xs" style={{ color: '#2d5a3d', whiteSpace: 'nowrap' }}>Speed</span>
          <input
            type="range" min="0.2" max="3" step="0.1" value={speed}
            onChange={e => setSpeed(parseFloat(e.target.value))}
            style={{ flex: 1, accentColor: '#00ff88', cursor: 'none' }}
          />
          <span className="font-mono text-xs w-8" style={{ color: '#00ff88' }}>{speed.toFixed(1)}×</span>
        </div>

        {/* Signal strength readout */}
        {result && (
          <div className="font-mono text-xs px-3 py-2 rounded-lg"
            style={{ background: 'rgba(0,255,136,0.04)', border: '1px solid rgba(0,255,136,0.1)', color: '#2d5a3d' }}>
            Signal retained:&nbsp;
            <span style={{ color: result.total > 5 ? '#f87171' : result.total > 2 ? '#f59e0b' : '#00ff88', fontWeight: 600 }}>
              {(Math.exp(-result.total * 0.04) * 100).toFixed(1)}%
            </span>
          </div>
        )}
      </div>

      {/* No result placeholder */}
      {!result && (
        <p className="font-mono text-xs mt-3 text-center" style={{ color: '#1a3d28' }}>
          Run a simulation to see live signal propagation </p>
      )}
    </div>
  )
}