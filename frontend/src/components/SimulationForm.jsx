import { useState, useRef, useEffect } from 'react'
import axios from 'axios'

const defaultValues = {
  fiber_type: 'singlemode',
  length: 10,
  wavelength: 1310,
  bend_radius: 10,
  n_core: 1.48,
  n_cladding: 1.46,
}

const fiberGroups = [
  {
    group: 'Standard Types',
    options: [
      { value: 'singlemode',   label: 'Single Mode Fiber' },
      { value: 'multimode',    label: 'Multi Mode Fiber'  },
    ]
  },
  {
    group: 'Profile Types',
    options: [
      { value: 'step_index',   label: 'Step Index Fiber'   },
      { value: 'graded_index', label: 'Graded Index Fiber' },
    ]
  },
  {
    group: 'Specialty Types',
    options: [
      { value: 'pof', label: 'Plastic Optical Fiber (POF)'     },
      { value: 'pcf', label: 'Photonic Crystal Fiber (PCF)'    },
      { value: 'dsf', label: 'Dispersion Shifted Fiber (DSF)'  },
    ]
  },
]

const fiberInfo = {
  singlemode:   '◎ Small core ~9µm. Lowest loss. Used in long-distance telecom.',
  multimode:    '◎ Large core ~50-62.5µm. Higher loss. Short-distance LANs.',
  step_index:   '◎ Abrupt core-cladding boundary. High modal dispersion & loss.',
  graded_index: '◎ Gradual refractive index profile. Reduces modal dispersion significantly.',
  pof:          '◎ Plastic core. Very high loss but flexible. Used in consumer devices.',
  pcf:          '◎ Air-hole microstructure. Ultra-low loss & tunable dispersion.',
  dsf:          '◎ Zero dispersion shifted to 1550nm. Optimized for long-haul DWDM.',
}

// Flatten for label lookup
const allOptions = fiberGroups.flatMap(g => g.options)

function CustomDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const selectedLabel = allOptions.find(o => o.value === value)?.label || ''

  // Close on outside click
  useEffect(() => {
    const handler = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSelect = (val) => {
    onChange(val)
    setOpen(false)
  }

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%', zIndex: 50 }}>

      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%',
          background: 'rgba(5,15,10,0.9)',
          border: `1px solid ${open ? '#00ff88' : 'rgba(0,255,136,0.18)'}`,
          borderRadius: 8,
          color: '#d1fae5',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '0.875rem',
          padding: '0.65rem 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'none',
          transition: 'border-color 0.25s, box-shadow 0.25s',
          boxShadow: open ? '0 0 16px rgba(0,255,136,0.2)' : 'none',
          textAlign: 'left',
        }}>
        <span>{selectedLabel}</span>
        <span style={{
          color: '#00ff88',
          fontSize: '0.7rem',
          transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.3s ease',
          display: 'inline-block',
        }}>▼</span>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 6px)',
          left: 0, right: 0,
          background: '#0a1f14',
          border: '1px solid rgba(0,255,136,0.2)',
          borderRadius: 10,
          overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 30px rgba(0,255,136,0.08)',
          animation: 'fadeUp 0.2s cubic-bezier(0.16,1,0.3,1) forwards',
        }}>
          {fiberGroups.map((group, gi) => (
            <div key={gi}>
              {/* Group label */}
              <div style={{
                padding: '8px 14px 4px',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.6rem',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: '#f59e0b',
                borderTop: gi > 0 ? '1px solid rgba(0,255,136,0.08)' : 'none',
                marginTop: gi > 0 ? 4 : 0,
              }}>
                {group.group}
              </div>

              {/* Options */}
              {group.options.map((opt) => (
                <div
                  key={opt.value}
                  onClick={() => handleSelect(opt.value)}
                  style={{
                    padding: '10px 14px 10px 22px',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.8rem',
                    color: value === opt.value ? '#00ff88' : '#4b7a5e',
                    background: value === opt.value ? 'rgba(0,255,136,0.08)' : 'transparent',
                    cursor: 'none',
                    transition: 'all 0.15s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    borderLeft: value === opt.value ? '2px solid #00ff88' : '2px solid transparent',
                  }}
                  onMouseEnter={e => {
                    if (value !== opt.value) {
                      e.currentTarget.style.background = 'rgba(0,255,136,0.04)'
                      e.currentTarget.style.color = '#d1fae5'
                    }
                  }}
                  onMouseLeave={e => {
                    if (value !== opt.value) {
                      e.currentTarget.style.background = 'transparent'
                      e.currentTarget.style.color = '#4b7a5e'
                    }
                  }}>
                  <span style={{
                    width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                    background: value === opt.value ? '#00ff88' : '#2d5a3d',
                    boxShadow: value === opt.value ? '0 0 6px #00ff88' : 'none',
                    transition: 'all 0.15s',
                  }} />
                  {opt.label}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function SimulationForm({ onResult }) {
  const [form, setForm] = useState(defaultValues)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [focusedField, setFocusedField] = useState(null)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    setError('')
    setLoading(true)
    try {
      const res = await axios.post('https://fibervision-backend.onrender.com/calculate-loss', {
        ...form,
        length:      parseFloat(form.length),
        wavelength:  parseFloat(form.wavelength),
        bend_radius: parseFloat(form.bend_radius),
        n_core:      parseFloat(form.n_core),
        n_cladding:  parseFloat(form.n_cladding),
      })
      onResult(res.data, form.fiber_type)
    } catch {
      setError('⚠ Backend unreachable. Start Flask on port 5000.')
    }
    setLoading(false)
  }

  const fields = [
    { label: 'Length',                    unit: 'km',  name: 'length',      step: '0.1'   },
    { label: 'Wavelength',                unit: 'nm',  name: 'wavelength',  step: '1'     },
    { label: 'Bend Radius',               unit: 'mm',  name: 'bend_radius', step: '0.1'   },
    { label: 'Core Refractive Index',     unit: 'n₁',  name: 'n_core',      step: '0.001' },
    { label: 'Cladding Refractive Index', unit: 'n₂',  name: 'n_cladding',  step: '0.001' },
  ]

  return (
    <div className="glass-card p-6 w-full" style={{ animation: 'fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) forwards' }}>

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div style={{ width: 3, height: 24, background: 'linear-gradient(180deg, #00ff88, #f59e0b)', borderRadius: 2 }} />
        <h2 className="font-display text-sm font-bold tracking-widest" style={{ color: '#00ff88' }}>
          SIMULATION INPUTS
        </h2>
      </div>

      {/* Fiber Type custom dropdown */}
      <div className="mb-5">
        <label className="block font-mono text-xs uppercase tracking-widest mb-2" style={{ color: '#2d5a3d' }}>
          Fiber Type
        </label>
        <CustomDropdown
          value={form.fiber_type}
          onChange={val => setForm({ ...form, fiber_type: val })}
        />

        {/* Info badge */}
        {form.fiber_type && (
          <div className="mt-2 px-3 py-2 rounded-lg font-mono text-xs leading-relaxed"
            style={{ background: 'rgba(0,255,136,0.04)', border: '1px solid rgba(0,255,136,0.1)', color: '#2d5a3d' }}>
            {fiberInfo[form.fiber_type]}
          </div>
        )}
      </div>

      {/* Number fields */}
      {fields.map(({ label, unit, name, step }, i) => (
        <div key={name} className="mb-4 fade-up" style={{ animationDelay: `${0.1 + i * 0.06}s` }}>
          <label className="flex items-center justify-between font-mono text-xs uppercase tracking-widest mb-2">
            <span style={{ color: focusedField === name ? '#00ff88' : '#2d5a3d', transition: 'color 0.2s' }}>{label}</span>
            <span style={{ color: '#f59e0b', opacity: 0.7 }}>{unit}</span>
          </label>
          <input
            type="number"
            name={name}
            step={step}
            value={form[name]}
            onChange={handleChange}
            onFocus={() => setFocusedField(name)}
            onBlur={() => setFocusedField(null)}
            className="sim-input"
          />
        </div>
      ))}

      {error && (
        <p className="font-mono text-xs mb-4 p-3 rounded-lg"
          style={{ color: '#f87171', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
          {error}
        </p>
      )}

      {/* Run button */}
      <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full mt-2"
        style={{ opacity: loading ? 0.75 : 1 }}>
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span style={{
              display: 'inline-block', width: 12, height: 12,
              border: '2px solid #050f0a', borderTopColor: 'transparent',
              borderRadius: '50%', animation: 'spin-slow 0.6s linear infinite',
            }} />
            SIMULATING...
          </span>
        ) : '⚡ RUN SIMULATION'}
      </button>

      {/* Reset button */}
      <button onClick={() => { setForm(defaultValues); onResult(null, 'singlemode') }}
        className="w-full mt-3 font-mono text-xs uppercase tracking-widest py-2 rounded-lg transition-all"
        style={{ color: '#2d5a3d', border: '1px solid rgba(0,255,136,0.08)' }}
        onMouseEnter={e => { e.currentTarget.style.color = '#00ff88'; e.currentTarget.style.borderColor = 'rgba(0,255,136,0.25)' }}
        onMouseLeave={e => { e.currentTarget.style.color = '#2d5a3d'; e.currentTarget.style.borderColor = 'rgba(0,255,136,0.08)' }}>
        ↺ RESET SIMULATION
      </button>
    </div>
  )
}