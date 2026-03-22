import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, CartesianGrid,
  PieChart, Pie,
} from 'recharts'

const COLORS = ['#00ff88', '#f59e0b', '#34d399', '#fb923c']

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return (
    <div style={{
      background: 'rgba(10,31,20,0.95)', border: '1px solid rgba(0,255,136,0.25)',
      borderRadius: 8, padding: '8px 14px', fontFamily: 'JetBrains Mono',
    }}>
      <p style={{ color: '#00ff88', fontSize: 11, marginBottom: 2 }}>{label}</p>
      <p style={{ color: '#d1fae5', fontSize: 13, fontWeight: 600 }}>{payload[0].value} <span style={{ color: '#4b7a5e', fontSize: 10 }}>dB</span></p>
    </div>
  )
  return null
}

function ChartCard({ title, delay, children }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => { setTimeout(() => setVisible(true), delay) }, [delay])
  return (
    <div className="glass-card p-5" style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(20px)',
      transition: 'opacity 0.6s ease, transform 0.6s ease',
    }}>
      <div className="flex items-center gap-2 mb-4">
        <div style={{ width: 3, height: 16, background: 'linear-gradient(180deg, #00ff88, #f59e0b)', borderRadius: 2 }} />
        <h3 className="font-display text-xs font-bold tracking-widest" style={{ color: '#00ff88' }}>{title}</h3>
      </div>
      {children}
    </div>
  )
}

export default function ResultCharts({ result }) {
  const [totalVisible, setTotalVisible] = useState(false)
  useEffect(() => { setTimeout(() => setTotalVisible(true), 50) }, [result])

  if (!result) return null

  const barData = [
    { name: 'Absorption',    loss: result.absorption },
    { name: 'Scattering',    loss: result.scattering },
    { name: 'Bending',       loss: result.bending },
    { name: 'Core-Clad',     loss: result.core_cladding },
  ]
  const lineData = Array.from({ length: 11 }, (_, i) => ({
    km: i,
    loss: parseFloat((result.total / 10 * i).toFixed(3)),
  }))

  return (
    <div className="flex flex-col gap-5 w-full">

      {/* Total loss */}
      <div className="glass-card p-6 text-center" style={{
        opacity: totalVisible ? 1 : 0,
        transform: totalVisible ? 'scale(1)' : 'scale(0.95)',
        transition: 'all 0.5s cubic-bezier(0.16,1,0.3,1)',
        border: '1px solid rgba(0,255,136,0.2)',
        boxShadow: '0 0 40px rgba(0,255,136,0.08)',
      }}>
        <p className="font-mono text-xs uppercase tracking-widest mb-2" style={{ color: '#2d5a3d' }}>
          Total Signal Loss
        </p>
        <p className="font-display font-black" style={{ fontSize: '4rem', color: '#00ff88', lineHeight: 1, textShadow: '0 0 40px rgba(0,255,136,0.4)' }}>
          {result.total}
        </p>
        <p className="font-mono text-sm mt-1" style={{ color: '#2d5a3d' }}>dB</p>

        {/* Loss breakdown pills */}
        <div className="flex flex-wrap gap-2 justify-center mt-4">
          {barData.map((d, i) => (
            <span key={d.name} className="font-mono text-xs px-3 py-1 rounded-full"
              style={{ background: `${COLORS[i]}18`, border: `1px solid ${COLORS[i]}44`, color: COLORS[i] }}>
              {d.name}: {d.loss} dB
            </span>
          ))}
        </div>
      </div>

      {/* Bar chart */}
      <ChartCard title="LOSS COMPARISON" delay={150}>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData} barCategoryGap="30%">
            <XAxis dataKey="name" tick={{ fill: '#2d5a3d', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#2d5a3d', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,255,136,0.04)' }} />
            <Bar dataKey="loss" radius={[6, 6, 0, 0]}>
              {barData.map((_, i) => (
                <Cell key={i} fill={COLORS[i]} style={{ filter: `drop-shadow(0 0 6px ${COLORS[i]}88)` }} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Line chart */}
      <ChartCard title="LOSS vs DISTANCE" delay={300}>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={lineData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,136,0.06)" />
            <XAxis dataKey="km" tick={{ fill: '#2d5a3d', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              axisLine={false} tickLine={false}
              label={{ value: 'km', position: 'insideBottomRight', fill: '#2d5a3d', fontSize: 10, offset: -4 }} />
            <YAxis tick={{ fill: '#2d5a3d', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="loss" stroke="#00ff88" strokeWidth={2}
              dot={{ fill: '#050f0a', stroke: '#00ff88', strokeWidth: 2, r: 4 }}
              activeDot={{ fill: '#00ff88', r: 6, style: { filter: 'drop-shadow(0 0 6px #00ff88)' } }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Pie chart */}
      <ChartCard title="LOSS DISTRIBUTION" delay={450}>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={barData.map(d => ({ name: d.name, value: d.loss }))}
              cx="50%" cy="50%"
              innerRadius={50} outerRadius={85}
              dataKey="value" paddingAngle={3}
              label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
              labelLine={{ stroke: '#2d5a3d', strokeWidth: 1 }}>
              {barData.map((_, i) => (
                <Cell key={i} fill={COLORS[i]} style={{ filter: `drop-shadow(0 0 8px ${COLORS[i]}66)` }} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex flex-wrap gap-3 justify-center mt-2">
          {barData.map((d, i) => (
            <span key={d.name} className="flex items-center gap-1 font-mono text-xs" style={{ color: '#4b7a5e' }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i], display: 'inline-block' }} />
              {d.name}
            </span>
          ))}
        </div>
      </ChartCard>
    </div>
  )
}