import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const FIBER_CONFIGS = {
  singlemode: {
    label: 'Single Mode Fiber',
    coreRadius:     0.45,
    claddingRadius: 2.8,
    coatingRadius:  3.8,
    bufferRadius:   4.8,
    coreColor:      0x00ff88,
    claddingColor:  0x0a3d20,
    coatingColor:   0xf59e0b,
    bufferColor:    0x334155,
    coreDesc:       'Core — 8–10 µm diameter. Pure silica (SiO₂). Single light path.',
    claddingDesc:   'Cladding — 125 µm. Lower refractive index. Guides light by total internal reflection.',
    coatingDesc:    'Primary coating — 250 µm. Soft acrylate. Protects against micro-bending.',
    bufferDesc:     'Buffer — 900 µm. Hard plastic. Mechanical protection layer.',
  },
  multimode: {
    label: 'Multi Mode Fiber',
    coreRadius:     1.6,
    claddingRadius: 2.8,
    coatingRadius:  3.8,
    bufferRadius:   4.8,
    coreColor:      0xf59e0b,
    claddingColor:  0x3d2800,
    coatingColor:   0x38bdf8,
    bufferColor:    0x334155,
    coreDesc:       'Core — 50–62.5 µm diameter. Larger core allows multiple light modes simultaneously.',
    claddingDesc:   'Cladding — 125 µm. Reflects light back into the core via TIR.',
    coatingDesc:    'Primary coating — 250 µm. Acrylate polymer. Strain relief.',
    bufferDesc:     'Buffer — 900 µm. Tight-buffered jacket. Short-distance protection.',
  },
  step_index: {
    label: 'Step Index Fiber',
    coreRadius:     1.8,
    claddingRadius: 2.8,
    coatingRadius:  3.8,
    bufferRadius:   4.8,
    coreColor:      0x38bdf8,
    claddingColor:  0x0c2d3d,
    coatingColor:   0xa78bfa,
    bufferColor:    0x334155,
    coreDesc:       'Core — Uniform refractive index. Abrupt step at core-cladding boundary.',
    claddingDesc:   'Cladding — Sharp refractive index boundary causes high modal dispersion.',
    coatingDesc:    'Primary coating — Standard acrylate UV-cured protective layer.',
    bufferDesc:     'Buffer — Outer mechanical protection. Nylon or PVDF material.',
  },
  graded_index: {
    label: 'Graded Index Fiber',
    coreRadius:     1.6,
    claddingRadius: 2.8,
    coatingRadius:  3.8,
    bufferRadius:   4.8,
    coreColor:      0xa78bfa,
    claddingColor:  0x2d1f4a,
    coatingColor:   0x34d399,
    bufferColor:    0x334155,
    coreDesc:       'Core — Parabolic refractive index gradient. Reduces modal dispersion significantly.',
    claddingDesc:   'Cladding — Gradual index transition minimizes light scattering at boundary.',
    coatingDesc:    'Primary coating — Dual-layer acrylate. Inner soft, outer hard.',
    bufferDesc:     'Buffer — Loose tube or tight buffer construction for flexibility.',
  },
  pof: {
    label: 'Plastic Optical Fiber',
    coreRadius:     2.4,
    claddingRadius: 2.8,
    coatingRadius:  3.6,
    bufferRadius:   4.8,
    coreColor:      0xfb923c,
    claddingColor:  0x3d1a00,
    coatingColor:   0xf87171,
    bufferColor:    0x334155,
    coreDesc:       'Core — PMMA plastic. Huge 1mm core. Very high loss (100–1000 dB/km).',
    claddingDesc:   'Cladding — Thin fluorinated polymer. Much thinner than glass fiber cladding.',
    coatingDesc:    'Jacket — Direct overmold. No separate coating needed for POF.',
    bufferDesc:     'Outer jacket — PVC or polyethylene. Consumer-grade durability.',
  },
  pcf: {
    label: 'Photonic Crystal Fiber',
    coreRadius:     0.5,
    claddingRadius: 2.8,
    coatingRadius:  3.8,
    bufferRadius:   4.8,
    coreColor:      0x34d399,
    claddingColor:  0x052e1a,
    coatingColor:   0x00ff88,
    bufferColor:    0x334155,
    coreDesc:       'Core — Solid or hollow silica. Guidance via photonic bandgap or modified TIR.',
    claddingDesc:   'Microstructured cladding — Array of air holes running along fiber length.',
    coatingDesc:    'Coating — Standard acrylate. Protects delicate microstructure.',
    bufferDesc:     'Buffer — Often left uncoated in lab; jacketed for field deployment.',
  },
  dsf: {
    label: 'Dispersion Shifted Fiber',
    coreRadius:     0.5,
    claddingRadius: 2.8,
    coatingRadius:  3.8,
    bufferRadius:   4.8,
    coreColor:      0xf472b6,
    claddingColor:  0x3d0f28,
    coatingColor:   0xfbbf24,
    bufferColor:    0x334155,
    coreDesc:       'Core — Modified triangle or ring profile. Shifts zero-dispersion to 1550 nm.',
    claddingDesc:   'Cladding — Depressed or W-profile design to control waveguide dispersion.',
    coatingDesc:    'Coating — Standard dual-layer acrylate 250 µm protective coating.',
    bufferDesc:     'Buffer — 900 µm. Optimized for long-haul DWDM submarine systems.',
  },
}

const LAYERS = ['buffer', 'coating', 'cladding', 'core']
const LAYER_LABELS = {
  buffer:   'Buffer / Jacket',
  coating:  'Primary Coating',
  cladding: 'Cladding',
  core:     'Core',
}

// ── Inner canvas component — remounts cleanly on fiberType change ──
function ThreeCanvas({ fiberType, cfg, autoRef, explodeRef, rotRef, dragRef, hoveredRef, onLoaded, onHover, onSelect }) {
  const mountRef = useRef(null)

  useEffect(() => {
    if (!mountRef.current) return

    // Wait one frame so the DOM has fully painted and clientWidth is real
    const tid = setTimeout(() => {
      if (!mountRef.current) return

      const W = mountRef.current.clientWidth || 700
      const H = 420

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setSize(W, H)
      renderer.setPixelRatio(window.devicePixelRatio)
      renderer.setClearColor(0x000000, 0)
      mountRef.current.appendChild(renderer.domElement)

      const scene  = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100)
      camera.position.set(0, 3, 14)
      camera.lookAt(0, 0, 0)

      scene.add(new THREE.AmbientLight(0xffffff, 0.4))
      const key = new THREE.DirectionalLight(0xffffff, 1.2)
      key.position.set(5, 8, 6); scene.add(key)
      const fill = new THREE.DirectionalLight(0x88ffcc, 0.4)
      fill.position.set(-6, -2, 4); scene.add(fill)
      const rim = new THREE.DirectionalLight(0xffffff, 0.3)
      rim.position.set(0, -6, -8); scene.add(rim)

      const fiberLength = 12
      const segments   = 128
      const meshes     = {}

      const makeTube = (innerR, outerR, color, opacity, name) => {
        const geo = new THREE.CylinderGeometry(outerR, outerR, fiberLength, segments, 1, false)
        const mat = new THREE.MeshPhysicalMaterial({
          color, transparent: opacity < 1, opacity,
          roughness: 0.2, metalness: 0.1, side: THREE.DoubleSide,
        })
        const mesh = new THREE.Mesh(geo, mat)
        mesh.name  = name

        if (innerR > 0) {
          const rGeo = new THREE.RingGeometry(innerR, outerR, segments)
          const rMat = mat.clone()
          const rT   = new THREE.Mesh(rGeo, rMat)
          const rB   = new THREE.Mesh(rGeo, rMat)
          rT.position.y =  fiberLength / 2; rT.rotation.x = -Math.PI / 2
          rB.position.y = -fiberLength / 2; rB.rotation.x =  Math.PI / 2
          mesh.add(rT, rB)
        } else {
          const cGeo = new THREE.CircleGeometry(outerR, segments)
          const cMat = mat.clone()
          const cT   = new THREE.Mesh(cGeo, cMat)
          const cB   = new THREE.Mesh(cGeo, cMat)
          cT.position.y =  fiberLength / 2; cT.rotation.x = -Math.PI / 2
          cB.position.y = -fiberLength / 2; cB.rotation.x =  Math.PI / 2
          mesh.add(cT, cB)
        }
        return mesh
      }

      const c = cfg
      meshes.buffer   = makeTube(c.coatingRadius,  c.bufferRadius,   c.bufferColor,   0.82, 'buffer')
      meshes.coating  = makeTube(c.claddingRadius, c.coatingRadius,  c.coatingColor,  0.88, 'coating')
      meshes.cladding = makeTube(c.coreRadius,     c.claddingRadius, c.claddingColor, 0.92, 'cladding')
      meshes.core     = makeTube(0,                c.coreRadius,     c.coreColor,     1.0,  'core')

      if (fiberType === 'pcf') {
        const holeR   = 0.18
        const holeGeo = new THREE.CylinderGeometry(holeR, holeR, fiberLength + 0.1, 32)
        const holeMat = new THREE.MeshPhysicalMaterial({ color: 0x001a0a, roughness: 0.1, metalness: 0 })
        ;[[0.9,6],[1.5,12],[2.1,18]].forEach(([r, n]) => {
          for (let i = 0; i < n; i++) {
            const a    = (i / n) * Math.PI * 2
            const hole = new THREE.Mesh(holeGeo, holeMat)
            hole.position.x = Math.cos(a) * r
            hole.position.z = Math.sin(a) * r
            meshes.cladding.add(hole)
          }
        })
      }

      if (fiberType === 'graded_index') {
        for (let i = 5; i >= 1; i--) {
          const r = (i / 5) * cfg.coreRadius * 0.9
          meshes.core.add(makeTube(0, r, new THREE.Color(r / cfg.coreRadius, 0, r / cfg.coreRadius * 0.3), 0.15, 'grad' + i))
        }
      }

      Object.values(meshes).forEach(m => scene.add(m))
      onLoaded()

      // Raycaster
      const raycaster = new THREE.Raycaster()
      const mouse2d   = new THREE.Vector2()
      const getHit    = (cx, cy) => {
        const rect = renderer.domElement.getBoundingClientRect()
        mouse2d.x  = ((cx - rect.left) / rect.width)  * 2 - 1
        mouse2d.y  = -((cy - rect.top) / rect.height) * 2 + 1
        raycaster.setFromCamera(mouse2d, camera)
        const hits = raycaster.intersectObjects(Object.values(meshes), true)
        if (!hits.length) return null
        let obj = hits[0].object
        while (obj.parent && !obj.name) obj = obj.parent
        return obj.name && meshes[obj.name] ? obj.name : null
      }

      // Mouse events
      const onMD = e => {
        dragRef.current = { active: true, moved: false, lastX: e.clientX, lastY: e.clientY }
        renderer.domElement.style.cursor = 'grabbing'
      }
      const onMM = e => {
        if (dragRef.current.active) {
          const dx = e.clientX - dragRef.current.lastX
          const dy = e.clientY - dragRef.current.lastY
          rotRef.current.y += dx * 0.008
          rotRef.current.x  = Math.max(-0.8, Math.min(0.8, rotRef.current.x + dy * 0.005))
          dragRef.current.lastX = e.clientX
          dragRef.current.lastY = e.clientY
          dragRef.current.moved = true
          return
        }
        const name = getHit(e.clientX, e.clientY)
        hoveredRef.current = name
        onHover(name)
        renderer.domElement.style.cursor = name ? 'pointer' : 'grab'
      }
      const onMU = e => {
        if (!dragRef.current.moved) onSelect(getHit(e.clientX, e.clientY))
        dragRef.current.active = false
        dragRef.current.moved  = false
        renderer.domElement.style.cursor = 'grab'
      }
      const onML = () => {
        dragRef.current.active = false
        dragRef.current.moved  = false
      }

      renderer.domElement.addEventListener('mousedown',  onMD)
      renderer.domElement.addEventListener('mousemove',  onMM)
      renderer.domElement.addEventListener('mouseup',    onMU)
      renderer.domElement.addEventListener('mouseleave', onML)

      // Keyboard
      const onKey = e => {
        if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return
        e.preventDefault()
        const s = 0.08
        if (e.key === 'ArrowLeft')  rotRef.current.y -= s
        if (e.key === 'ArrowRight') rotRef.current.y += s
        if (e.key === 'ArrowUp')    rotRef.current.x = Math.max(-0.8, rotRef.current.x - s)
        if (e.key === 'ArrowDown')  rotRef.current.x = Math.min( 0.8, rotRef.current.x + s)
      }
      window.addEventListener('keydown', onKey)

      // Explode state
      const currentExplode  = { buffer: 0, coating: 0, cladding: 0, core: 0 }
      const explodeOffsets  = { buffer: 3.5, coating: 2.2, cladding: 1.1, core: 0 }

      // Animation loop
      let animId
      const animate = () => {
        animId = requestAnimationFrame(animate)
        if (autoRef.current && !dragRef.current.active) rotRef.current.y += 0.006
        Object.values(meshes).forEach(m => {
          m.rotation.y = rotRef.current.y
          m.rotation.x = rotRef.current.x
        })
        LAYERS.forEach(name => {
          const target = explodeRef.current ? explodeOffsets[name] : 0
          currentExplode[name] += (target - currentExplode[name]) * 0.08
          const dir = name === 'core' ? 0 : name === 'cladding' ? 1 : name === 'coating' ? 2 : 3
          meshes[name].position.x = currentExplode[name] * (dir - 1.5) * 0.55
        })
        LAYERS.forEach(name => {
          const mat = meshes[name].material
          if (!mat) return
          if (!mat.emissive) mat.emissive = new THREE.Color(0)
          mat.emissiveIntensity = hoveredRef.current === name ? 0.18 : 0
        })
        renderer.render(scene, camera)
      }
      animate()

      // Cleanup
      mountRef.current._destroy = () => {
        cancelAnimationFrame(animId)
        renderer.domElement.removeEventListener('mousedown',  onMD)
        renderer.domElement.removeEventListener('mousemove',  onMM)
        renderer.domElement.removeEventListener('mouseup',    onMU)
        renderer.domElement.removeEventListener('mouseleave', onML)
        window.removeEventListener('keydown', onKey)
        renderer.dispose()
        if (mountRef.current && renderer.domElement.parentNode === mountRef.current) {
          mountRef.current.removeChild(renderer.domElement)
        }
      }
    }, 60) // 60ms delay — lets DOM paint first

    return () => {
      clearTimeout(tid)
      mountRef.current?._destroy?.()
    }
  }, []) // empty deps — this component fully remounts on fiberType change via key prop

  return (
    <div
      ref={mountRef}
      style={{
        width: '100%', height: 420,
        borderRadius: 10, overflow: 'hidden',
        border: '1px solid rgba(0,255,136,0.1)',
        background: 'radial-gradient(ellipse at 50% 40%, #0a1f14 0%, #050f0a 80%)',
        cursor: 'grab',
      }}
    />
  )
}

// ── Main exported component ───────────────────────
export default function FiberViewer3D({ fiberType = 'singlemode' }) {
  const [active,      setActive]      = useState(null)
  const [hovered,     setHovered]     = useState(null)
  const [autoRotate,  setAutoRotate]  = useState(true)
  const [exploded,    setExploded]    = useState(false)
  const [loaded,      setLoaded]      = useState(false)

  const autoRef    = useRef(true)
  const explodeRef = useRef(false)
  const rotRef     = useRef({ x: 0.3, y: 0 })
  const dragRef    = useRef({ active: false, moved: false, lastX: 0, lastY: 0 })
  const hoveredRef = useRef(null)

  // Keep refs in sync with state
  useEffect(() => { autoRef.current    = autoRotate }, [autoRotate])
  useEffect(() => { explodeRef.current = exploded   }, [exploded])

  // Reset loaded flag when fiber type changes so spinner shows briefly
  useEffect(() => { setLoaded(false) }, [fiberType])

  const cfg = FIBER_CONFIGS[fiberType] || FIBER_CONFIGS.singlemode

  const layerColors = {
    core:     `#${cfg.coreColor.toString(16).padStart(6,'0')}`,
    cladding: `#${cfg.claddingColor.toString(16).padStart(6,'0')}`,
    coating:  `#${cfg.coatingColor.toString(16).padStart(6,'0')}`,
    buffer:   '#334155',
  }

  const activeInfo = active ? {
    buffer:   cfg.bufferDesc,
    coating:  cfg.coatingDesc,
    cladding: cfg.claddingDesc,
    core:     cfg.coreDesc,
  }[active] : null

  return (
    <div className="glass-card p-5" style={{ animation: 'fadeUp 0.5s ease forwards' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div style={{ width: 3, height: 24, background: 'linear-gradient(180deg,#00ff88,#f59e0b)', borderRadius: 2 }} />
          <div>
            <h3 className="font-display text-sm font-bold tracking-widest" style={{ color: '#00ff88' }}>
              3D FIBER VIEWER
            </h3>
            <p className="font-mono text-xs mt-0.5" style={{ color: '#2d5a3d' }}>{cfg.label}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setAutoRotate(r => !r)}
            className="font-mono text-xs uppercase tracking-widest px-3 py-1.5 rounded-lg transition-all"
            style={{
              background: autoRotate ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${autoRotate ? 'rgba(0,255,136,0.3)' : 'rgba(255,255,255,0.08)'}`,
              color: autoRotate ? '#00ff88' : '#2d5a3d',
            }}>
            ↻ Auto
          </button>
          <button
            onClick={() => setExploded(e => !e)}
            className="font-mono text-xs uppercase tracking-widest px-3 py-1.5 rounded-lg transition-all"
            style={{
              background: exploded ? 'rgba(245,158,11,0.12)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${exploded ? 'rgba(245,158,11,0.4)' : 'rgba(255,255,255,0.08)'}`,
              color: exploded ? '#f59e0b' : '#2d5a3d',
            }}>
            ⊞ Explode
          </button>
        </div>
      </div>

      {/* Canvas wrapper — relative so spinner can overlay */}
      <div style={{ position: 'relative' }}>
        {/* key={fiberType} forces a full unmount+remount when fiber type changes */}
        <ThreeCanvas
          key={fiberType}
          fiberType={fiberType}
          cfg={cfg}
          autoRef={autoRef}
          explodeRef={explodeRef}
          rotRef={rotRef}
          dragRef={dragRef}
          hoveredRef={hoveredRef}
          onLoaded={() => setLoaded(true)}
          onHover={name => setHovered(name)}
          onSelect={name => setActive(a => a === name ? null : name)}
        />

        {/* Loading spinner overlay */}
        {!loaded && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            background: 'rgba(5,15,10,0.92)', borderRadius: 10,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              border: '2px solid rgba(0,255,136,0.15)',
              borderTopColor: '#00ff88',
              animation: 'spin-slow 0.8s linear infinite',
              marginBottom: 12,
            }} />
            <div className="font-mono text-xs tracking-widest" style={{ color: '#2d5a3d' }}>
              Loading 3D scene...
            </div>
          </div>
        )}
      </div>

      {/* Layer buttons */}
      <div className="flex flex-wrap gap-2 mt-4">
        {LAYERS.slice().reverse().map(name => (
          <button
            key={name}
            onClick={() => setActive(a => a === name ? null : name)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono text-xs transition-all"
            style={{
              background: active === name ? `${layerColors[name]}22` : 'rgba(255,255,255,0.03)',
              border: `1px solid ${active === name ? layerColors[name] + '88' : 'rgba(255,255,255,0.08)'}`,
              color: active === name ? layerColors[name] : '#4b7a5e',
              boxShadow: active === name ? `0 0 12px ${layerColors[name]}33` : 'none',
            }}>
            <span style={{
              width: 8, height: 8, borderRadius: '50%',
              background: layerColors[name], display: 'inline-block',
              boxShadow: active === name ? `0 0 6px ${layerColors[name]}` : 'none',
            }} />
            {LAYER_LABELS[name]}
          </button>
        ))}
      </div>

      {/* Info panel */}
      {activeInfo && (
        <div className="mt-3 p-4 rounded-xl font-mono text-xs leading-relaxed"
          style={{
            background: `${layerColors[active]}0d`,
            border: `1px solid ${layerColors[active]}33`,
            color: '#94a3b8',
            animation: 'fadeUp 0.3s ease forwards',
          }}>
          <span style={{ color: layerColors[active], fontWeight: 600 }}>
            {LAYER_LABELS[active]}
          </span>
          &nbsp;— {activeInfo}
        </div>
      )}

      <p className="font-mono text-xs mt-3 text-center" style={{ color: '#1a3d28' }}>
        Click &amp; drag to rotate · Arrow keys to rotate · Click layer to inspect · Explode to separate layers
      </p>
    </div>
  )
}