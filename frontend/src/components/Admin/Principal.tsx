import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'
import './Principal.css'

type AdminPrincipalProps = {
  onLogout?: () => void
}

type AdminSection =
  | 'dashboard'
  | 'reports'
  | 'zones'
  | 'clients'
  | 'employees'
  | 'inventory'
  | 'warehouse'
  | 'orders'
  | 'finance'
  | 'cancellations'
  | 'ai'
  | 'settings'

type Zone = 'all' | 'ancash' | 'la-libertad' | 'norte-chico'

const zoneLabels: Record<Zone, string> = {
  all: 'Todas las zonas',
  ancash: 'Ancash',
  'la-libertad': 'La Libertad',
  'norte-chico': 'Norte Chico',
}

const navGroups: Array<{
  label: string
  items: Array<{ section: AdminSection; icon: string; label: string; badge?: string; tone?: 'green' | 'amber' | 'red' }>
}> = [
  {
    label: 'Principal',
    items: [
      { section: 'dashboard', icon: 'grid', label: 'Dashboard' },
      { section: 'reports', icon: 'chart', label: 'Reportes y analisis' },
      { section: 'zones', icon: 'map', label: 'Vista por zonas' },
    ],
  },
  {
    label: 'Gestion',
    items: [
      { section: 'clients', icon: 'users', label: 'Usuarios y clientes', badge: '128' },
      { section: 'employees', icon: 'briefcase', label: 'Empleados', badge: '24' },
      { section: 'inventory', icon: 'box', label: 'Inventario global' },
      { section: 'warehouse', icon: 'warehouse', label: 'Solicitudes de almacen', badge: '7', tone: 'amber' },
    ],
  },
  {
    label: 'Comercial',
    items: [
      { section: 'orders', icon: 'cart', label: 'Todos los pedidos', badge: '342', tone: 'green' },
      { section: 'finance', icon: 'money', label: 'Finanzas y pagos' },
      { section: 'cancellations', icon: 'x', label: 'Cancelaciones y reembolsos', badge: '5', tone: 'red' },
      { section: 'ai', icon: 'bot', label: 'IA - Consultas' },
    ],
  },
  {
    label: 'Sistema',
    items: [{ section: 'settings', icon: 'settings', label: 'Configuracion general' }],
  },
]

const sparkData = [20, 35, 28, 45, 38, 52, 48]

const kpis = [
  { icon: 'trend', label: 'Ventas totales del mes', value: 'S/ 84,320.00', trend: '+18.4% vs mes anterior', color: '#2e7d32' },
  { icon: 'cart', label: 'Pedidos este mes', value: '342', trend: '+47 mas que abril', color: '#2563eb' },
  { icon: 'users', label: 'Clientes activos', value: '128', trend: '+23 nuevos este mes', color: '#7c3aed' },
  { icon: 'tag', label: 'Ticket promedio', value: 'S/ 246.50', trend: '+8.2% vs mes anterior', color: '#d97706' },
  { icon: 'x', label: 'Cancelaciones mes', value: '12', trend: '3 menos que abril', color: '#ef4444' },
]

const salesData = [
  { date: '1 may', value: 32, orders: 24 },
  { date: '3 may', value: 41, orders: 30 },
  { date: '5 may', value: 38, orders: 28 },
  { date: '7 may', value: 52, orders: 36 },
  { date: '9 may', value: 48, orders: 34 },
  { date: '11 may', value: 61, orders: 44 },
  { date: '13 may', value: 55, orders: 40 },
  { date: '15 may', value: 72, orders: 50 },
  { date: '17 may', value: 68, orders: 48 },
  { date: '19 may', value: 81, orders: 56 },
  { date: '21 may', value: 76, orders: 54 },
]

const zones = [
  { name: 'Ancash', key: 'ancash' as Zone, sales: 37944, orders: 154, employees: 8, progress: 78, color: '#2e7d32' },
  { name: 'La Libertad', key: 'la-libertad' as Zone, sales: 29512, orders: 118, employees: 6, progress: 65, color: '#3b82f6' },
  { name: 'Norte Chico', key: 'norte-chico' as Zone, sales: 16864, orders: 70, employees: 4, progress: 52, color: '#f59e0b' },
]

const topProducts = [
  { name: 'Fungicida Systhane 40 EC', category: 'Fungicidas', units: 248, amount: 12400, progress: 100 },
  { name: 'Abono foliar NPK 20-20-20', category: 'Fertilizantes', units: 186, amount: 9300, progress: 75 },
  { name: 'Insecticida Karate Zeon', category: 'Insecticidas', units: 142, amount: 7100, progress: 57 },
  { name: 'Herbicida Glifosato 48%', category: 'Herbicidas', units: 98, amount: 4900, progress: 40 },
  { name: 'Coadyuvante Break Thru', category: 'Coadyuvantes', units: 76, amount: 3800, progress: 31 },
]

const activities = [
  { text: 'Nuevo pedido #KCC-0851 de Maria Torres', time: 'hace 5 min', zone: 'Ancash', color: '#2e7d32' },
  { text: 'Nuevo cliente registrado: Carlos Perez', time: 'hace 12 min', zone: 'La Libertad', color: '#2563eb' },
  { text: 'Pedido #KCC-0842 cancelado', time: 'hace 18 min', zone: 'Norte Chico', color: '#ef4444' },
  { text: 'Reposicion aprobada: Fungicida Systhane', time: 'hace 25 min', zone: 'Ancash', color: '#f59e0b' },
  { text: 'Pedido #KCC-0849 entregado', time: 'hace 45 min', zone: 'Ancash', color: '#2e7d32' },
]

const employees = [
  { name: 'Carlos Mendoza', role: 'Vendedor', zone: 'Ancash', orders: 45, progress: 85, sales: 12400, chats: 28, active: true },
  { name: 'Maria Garcia', role: 'Vendedora', zone: 'La Libertad', orders: 38, progress: 72, sales: 9800, chats: 22, active: true },
  { name: 'Juan Torres', role: 'Vendedor', zone: 'Norte Chico', orders: 32, progress: 65, sales: 8200, chats: 19, active: true },
  { name: 'Ana Rojas', role: 'Vendedora', zone: 'Ancash', orders: 28, progress: 58, sales: 7100, chats: 15, active: true },
  { name: 'Luis Vargas', role: 'Vendedor', zone: 'La Libertad', orders: 24, progress: 48, sales: 6300, chats: 12, active: false },
]

const clients = [
  { name: 'Maria Torres', email: 'maria.torres@email.com', dni: '43XXX789', phone: '+51 9XX XXX XXX', zone: 'Ancash', orders: 24, total: 5840 },
  { name: 'Carlos Perez', email: 'carlos.perez@email.com', dni: '41XXX456', phone: '+51 9XX XXX XXX', zone: 'La Libertad', orders: 18, total: 4320 },
  { name: 'Ana Lopez', email: 'ana.lopez@email.com', dni: '42XXX123', phone: '+51 9XX XXX XXX', zone: 'Norte Chico', orders: 12, total: 2960 },
]

const orders = [
  { id: '#KCC-0851', client: 'Maria Torres', zone: 'Ancash', items: '4 items', total: 'S/ 380.50', status: 'Nuevo' },
  { id: '#KCC-0850', client: 'Ana Lopez', zone: 'La Libertad', items: '2 items', total: 'S/ 245.00', status: 'Alistando' },
  { id: '#KCC-0849', client: 'Carlos Rojas', zone: 'Norte Chico', items: '1 item', total: 'S/ 92.50', status: 'En ruta' },
  { id: '#KCC-0848', client: 'Juan Perez', zone: 'Ancash', items: '6 items', total: 'S/ 710.00', status: 'Entregado' },
]

const warehouseRequests = [
  { product: 'Fungicida Systhane 40 EC', employee: 'Carlos Mendoza', zone: 'Ancash', quantity: '50 kg', priority: 'Urgente', color: '#ef4444' },
  { product: 'Abono foliar NPK', employee: 'Maria Garcia', zone: 'La Libertad', quantity: '100 kg', priority: 'Critico', color: '#7f1d1d' },
  { product: 'Insecticida Karate Zeon', employee: 'Juan Torres', zone: 'Norte Chico', quantity: '25 L', priority: 'Normal', color: '#6b7280' },
  { product: 'Herbicida Glifosato', employee: 'Ana Rojas', zone: 'Ancash', quantity: '75 kg', priority: 'Urgente', color: '#ef4444' },
]

function Icon({ name }: { name: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  const paths: Record<string, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" {...common} /><rect x="14" y="3" width="7" height="7" rx="1.5" {...common} /><rect x="3" y="14" width="7" height="7" rx="1.5" {...common} /><rect x="14" y="14" width="7" height="7" rx="1.5" {...common} /></>,
    chart: <><path d="M4 19h16" {...common} /><path d="M7 16v-5" {...common} /><path d="M12 16V7" {...common} /><path d="M17 16v-8" {...common} /></>,
    map: <><path d="m9 18-6 3V6l6-3 6 3 6-3v15l-6 3-6-3Z" {...common} /><path d="M9 3v15M15 6v15" {...common} /></>,
    users: <><circle cx="9" cy="8" r="3" {...common} /><path d="M3.5 20a5.5 5.5 0 0 1 11 0" {...common} /><path d="M16 11a3 3 0 0 0 0-6M17 20a5 5 0 0 0-2-4" {...common} /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" {...common} /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" {...common} /></>,
    box: <><path d="m21 8-9-5-9 5 9 5 9-5Z" {...common} /><path d="M3 8v8l9 5 9-5V8M12 13v8" {...common} /></>,
    warehouse: <><path d="M3 21V9l9-6 9 6v12" {...common} /><path d="M7 21v-8h10v8M7 17h10" {...common} /></>,
    cart: <><circle cx="9" cy="20" r="1.5" {...common} /><circle cx="18" cy="20" r="1.5" {...common} /><path d="M3 4h2l2.2 11.2A2 2 0 0 0 9.15 17H18a2 2 0 0 0 1.95-1.55L21 9H7" {...common} /></>,
    money: <><rect x="3" y="6" width="18" height="12" rx="2" {...common} /><circle cx="12" cy="12" r="2.5" {...common} /><path d="M6 9h.01M18 15h.01" {...common} /></>,
    x: <><circle cx="12" cy="12" r="9" {...common} /><path d="m9 9 6 6M15 9l-6 6" {...common} /></>,
    bot: <><rect x="5" y="8" width="14" height="10" rx="3" {...common} /><path d="M12 8V4M9 13h.01M15 13h.01M8 18v2M16 18v2" {...common} /></>,
    settings: <><circle cx="12" cy="12" r="3" {...common} /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 0 1-4 0v-.05a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 0 1 0-4h.05a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 0 1 4 0v.05a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.88-.34l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.14.35.47.61.85.73.25.08.5.12.75.12a2 2 0 0 1 0 4h-.05A1.7 1.7 0 0 0 19.4 15Z" {...common} /></>,
    trend: <><path d="m4 17 6-6 4 4 6-8" {...common} /><path d="M14 7h6v6" {...common} /></>,
    tag: <><path d="M20 13 12 21l-9-9V4h8l9 9Z" {...common} /><path d="M7.5 7.5h.01" {...common} /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" {...common} /><path d="M10 21h4" {...common} /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" {...common} /><path d="M16 3v4M8 3v4M3 11h18" {...common} /></>,
    download: <><path d="M12 3v12" {...common} /><path d="m7 10 5 5 5-5" {...common} /><path d="M5 21h14" {...common} /></>,
    search: <><circle cx="11" cy="11" r="7" {...common} /><path d="m20 20-3.5-3.5" {...common} /></>,
  }

  return (
    <svg className="admin-icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name] ?? paths.grid}
    </svg>
  )
}

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function MiniSparkline({ color = '#2e7d32' }: { color?: string }) {
  const points = sparkData.map((value, index) => `${index * 16},${52 - value * 0.75}`).join(' ')
  return (
    <svg className="admin-spark" viewBox="0 0 96 44" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={`0,44 ${points} 96,44`} fill={color} opacity="0.12" />
      <polyline points={points} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SalesChart() {
  const max = Math.max(...salesData.map((item) => item.value))
  const line = salesData
    .map((item, index) => {
      const x = (index / (salesData.length - 1)) * 100
      const y = 100 - (item.value / max) * 86
      return `${x},${y}`
    })
    .join(' ')

  return (
    <section className="admin-panel admin-panel--wide">
      <div className="admin-panel__header">
        <h3>Evolucion de ventas</h3>
        <div className="admin-segment">
          <button className="is-active" type="button">Diario</button>
          <button type="button">Semanal</button>
          <button type="button">Mensual</button>
        </div>
      </div>
      <div className="admin-line-chart">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="adminSalesFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2e7d32" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#2e7d32" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polyline points={`0,100 ${line} 100,100`} fill="url(#adminSalesFill)" />
          <polyline points={line} fill="none" stroke="#2e7d32" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="admin-line-chart__axis">
          {salesData.map((item) => <span key={item.date}>{item.date}</span>)}
        </div>
      </div>
    </section>
  )
}

function Dashboard({ selectedZone }: { selectedZone: Zone }) {
  const filteredZoneName = zoneLabels[selectedZone]

  return (
    <div className="admin-view">
      <section className="admin-kpis">
        {kpis.map((item) => (
          <article className="admin-kpi" key={item.label}>
            <div className="admin-kpi__icon" style={{ color: item.color, backgroundColor: `${item.color}16` }}>
              <Icon name={item.icon} />
            </div>
            <p>{item.label}</p>
            <strong style={{ color: item.icon === 'x' ? item.color : undefined }}>{item.value}</strong>
            <span>{item.trend}</span>
            <MiniSparkline color={item.color} />
          </article>
        ))}
      </section>

      <section className="admin-grid admin-grid--charts">
        <SalesChart />
        <article className="admin-panel">
          <h3>Distribucion por zona</h3>
          <div className="admin-donut">
            <div>
              <strong>S/ 84.3k</strong>
              <span>Total</span>
            </div>
          </div>
          <div className="admin-zone-list">
            {zones.map((zone) => (
              <div key={zone.name}>
                <span><i style={{ backgroundColor: zone.color }} />{zone.name}</span>
                <strong>S/ {zone.sales.toLocaleString()}</strong>
              </div>
            ))}
          </div>
          <div className="admin-panel__footer">Zona lider: <strong>{filteredZoneName === 'Todas las zonas' ? 'Ancash' : filteredZoneName}</strong></div>
        </article>
      </section>

      <section className="admin-grid admin-grid--three">
        <TopProducts />
        <OrdersPipeline />
        <RecentActivity />
      </section>

      <section className="admin-grid admin-grid--bottom">
        <EmployeeTable />
        <WarehouseRequests compact />
      </section>
    </div>
  )
}

function TopProducts() {
  return (
    <article className="admin-panel">
      <div className="admin-panel__header">
        <h3>Productos estrella</h3>
        <span>Este mes</span>
      </div>
      <div className="admin-product-list">
        {topProducts.map((product, index) => (
          <div className="admin-product" key={product.name}>
            <div>
              <strong>#{index + 1}</strong>
              <div>
                <p>{product.name}</p>
                <span>{product.category}</span>
              </div>
            </div>
            <div className="admin-product__meta">
              <b>{product.units} uds</b>
              <span>S/ {product.amount.toLocaleString()}</span>
            </div>
            <div className="admin-progress"><i style={{ width: `${product.progress}%` }} /></div>
          </div>
        ))}
      </div>
    </article>
  )
}

function OrdersPipeline() {
  const segments = [
    { label: 'Nuevos', value: 25, color: '#2563eb' },
    { label: 'Alistando', value: 25, color: '#f59e0b' },
    { label: 'En ruta', value: 17, color: '#7c3aed' },
    { label: 'Entregados', value: 25, color: '#2e7d32' },
    { label: 'Cancelados', value: 8, color: '#ef4444' },
  ]

  return (
    <article className="admin-panel">
      <div className="admin-panel__header">
        <h3>Pipeline de pedidos</h3>
        <span>Hoy</span>
      </div>
      <div className="admin-stack">
        {segments.map((segment) => (
          <i key={segment.label} style={{ width: `${segment.value}%`, backgroundColor: segment.color }}>{segment.value}%</i>
        ))}
      </div>
      <div className="admin-legend">
        {segments.map((segment) => (
          <span key={segment.label}><i style={{ backgroundColor: segment.color }} />{segment.label}</span>
        ))}
      </div>
      <div className="admin-stat-list">
        {[
          ['Recibidos hoy', '24', '100%'],
          ['Alistados', '18', '75%'],
          ['En ruta', '12', '50%'],
          ['Entregados', '8', '33%'],
        ].map(([label, count, pct]) => (
          <div key={label}><span>{label}</span><strong>{count} <small>({pct})</small></strong></div>
        ))}
      </div>
    </article>
  )
}

function RecentActivity() {
  return (
    <article className="admin-panel">
      <h3>Ultimas actividades</h3>
      <div className="admin-timeline">
        {activities.map((activity) => (
          <div key={activity.text}>
            <i style={{ backgroundColor: activity.color }} />
            <p>{activity.text}</p>
            <span>{activity.time} · {activity.zone}</span>
          </div>
        ))}
      </div>
    </article>
  )
}

function EmployeeTable() {
  return (
    <article className="admin-panel admin-table-panel">
      <div className="admin-panel__header">
        <h3>Rendimiento de empleados</h3>
        <button type="button">Ver todos</button>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Empleado</th>
              <th>Zona</th>
              <th>Pedidos</th>
              <th>Ventas</th>
              <th>Chats</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee.name}>
                <td>
                  <div className="admin-person">
                    <span>{initials(employee.name)}</span>
                    <div><strong>{employee.name}</strong><small>{employee.role}</small></div>
                  </div>
                </td>
                <td><span className="admin-pill">{employee.zone}</span></td>
                <td><div className="admin-order-progress"><strong>{employee.orders}</strong><i><b style={{ width: `${employee.progress}%` }} /></i></div></td>
                <td className="admin-money">S/ {employee.sales.toLocaleString()}</td>
                <td>{employee.chats}</td>
                <td><span className={employee.active ? 'admin-status admin-status--ok' : 'admin-status'}>{employee.active ? 'Activo' : 'Inactivo'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  )
}

function WarehouseRequests({ compact = false }: { compact?: boolean }) {
  return (
    <article className={compact ? 'admin-panel' : 'admin-view'}>
      <div className={compact ? 'admin-panel__header' : 'admin-section-title'}>
        <h3>Almacen - Reposiciones</h3>
        <span className="admin-badge admin-badge--amber">7 pendientes</span>
      </div>
      <div className={compact ? 'admin-request-list' : 'admin-request-grid'}>
        {warehouseRequests.map((request) => (
          <div className="admin-request" key={`${request.product}-${request.employee}`}>
            <div className="admin-request__icon"><Icon name="box" /></div>
            <div>
              <strong>{request.product}</strong>
              <p>{request.employee} · {request.zone}</p>
              <div>
                <b>{request.quantity}</b>
                <span style={{ backgroundColor: request.color }}>{request.priority}</span>
              </div>
              <footer>
                <button type="button">Aprobar</button>
                <button type="button" className="admin-button--danger">Rechazar</button>
              </footer>
            </div>
          </div>
        ))}
      </div>
    </article>
  )
}

function Reports({ selectedZone }: { selectedZone: Zone }) {
  const types = [
    { icon: 'chart', label: 'Ventas', color: '#2e7d32' },
    { icon: 'box', label: 'Inventario', color: '#2563eb' },
    { icon: 'users', label: 'Clientes', color: '#7c3aed' },
    { icon: 'briefcase', label: 'Empleados', color: '#d97706' },
  ]

  return (
    <div className="admin-view">
      <section className="admin-panel">
        <h3>Tipo de reporte</h3>
        <div className="admin-report-types">
          {types.map((type, index) => (
            <button className={index === 0 ? 'is-active' : ''} key={type.label} type="button">
              <span style={{ color: type.color, backgroundColor: `${type.color}16` }}><Icon name={type.icon} /></span>
              {type.label}
            </button>
          ))}
        </div>
      </section>
      <section className="admin-panel admin-placeholder">
        <h3>Reporte de ventas</h3>
        <p>Reporte de ventas - Zona: {zoneLabels[selectedZone]}</p>
      </section>
    </div>
  )
}

function ZoneView() {
  return (
    <div className="admin-view">
      <section className="admin-panel admin-map-panel">
        <div className="admin-peru-map" aria-hidden="true">
          <span className="admin-map-dot admin-map-dot--north">Norte Chico</span>
          <span className="admin-map-dot admin-map-dot--ancash">Ancash</span>
          <span className="admin-map-dot admin-map-dot--libertad">La Libertad</span>
        </div>
        <div>
          <h3>Mapa de Peru</h3>
          <p>Vista operativa de las tres zonas comerciales.</p>
        </div>
      </section>
      <section className="admin-grid admin-grid--three">
        {zones.map((zone) => (
          <article className="admin-panel" key={zone.name}>
            <div className="admin-zone-heading"><i style={{ backgroundColor: zone.color }} /><h3>{zone.name}</h3></div>
            <div className="admin-zone-metrics">
              <div><span>Ventas</span><strong>S/ {(zone.sales / 1000).toFixed(1)}k</strong></div>
              <div><span>Pedidos</span><strong>{zone.orders}</strong></div>
              <div><span>Empleados</span><strong>{zone.employees}</strong></div>
            </div>
            <div className="admin-progress"><i style={{ width: `${zone.progress}%` }} /></div>
            <button type="button" className="admin-link-button">Ver detalle</button>
          </article>
        ))}
      </section>
    </div>
  )
}

function Clients() {
  return (
    <div className="admin-view">
      <div className="admin-chip-row">
        <span>128 clientes activos</span>
        <span>23 nuevos este mes</span>
        <span>5 bloqueados</span>
        <span>342 pedidos totales</span>
      </div>
      <div className="admin-toolbar">
        <label className="admin-search">
          <Icon name="search" />
          <input placeholder="Buscar clientes..." />
        </label>
        <button type="button">Zona</button>
        <button type="button">Estado</button>
        <button type="button"><Icon name="download" />Exportar</button>
        <button type="button" className="admin-button--primary">Nuevo cliente</button>
      </div>
      <ClientTable />
    </div>
  )
}

function ClientTable() {
  return (
    <article className="admin-panel admin-table-panel">
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>DNI</th>
              <th>Telefono</th>
              <th>Zona</th>
              <th>Pedidos</th>
              <th>Total gastado</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.email}>
                <td><div className="admin-person"><span>{initials(client.name)}</span><div><strong>{client.name}</strong><small>{client.email}</small></div></div></td>
                <td>{client.dni}</td>
                <td>{client.phone}</td>
                <td><span className="admin-pill">{client.zone}</span></td>
                <td>{client.orders}</td>
                <td className="admin-money">S/ {client.total.toLocaleString()}</td>
                <td><span className="admin-status admin-status--ok">Activo</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  )
}

function Employees() {
  return (
    <div className="admin-view">
      <div className="admin-section-title">
        <h3>Gestion de empleados</h3>
        <button type="button" className="admin-button--primary">Nuevo empleado</button>
      </div>
      <EmployeeTable />
    </div>
  )
}

function Inventory() {
  const stats = [
    { label: 'Total SKUs activos', value: '167', icon: 'box', color: '#2e7d32' },
    { label: 'Stock bajo', value: '14', icon: 'trend', color: '#f59e0b' },
    { label: 'Sin stock', value: '3', icon: 'x', color: '#ef4444' },
    { label: 'Valor total inventario', value: 'S/ 284,600', icon: 'money', color: '#2563eb' },
  ]

  return (
    <div className="admin-view">
      <section className="admin-stat-cards">
        {stats.map((stat) => (
          <article className="admin-panel admin-stat-card" key={stat.label}>
            <span style={{ color: stat.color, backgroundColor: `${stat.color}16` }}><Icon name={stat.icon} /></span>
            <p>{stat.label}</p>
            <strong style={{ color: stat.color }}>{stat.value}</strong>
          </article>
        ))}
      </section>
      <section className="admin-panel admin-placeholder">
        <h3>Inventario global</h3>
        <p>Tabla de inventario con stock por zona.</p>
      </section>
    </div>
  )
}

function Orders() {
  return (
    <div className="admin-view">
      <div className="admin-section-title">
        <h3>Todos los pedidos</h3>
        <span className="admin-badge admin-badge--green">342 activos</span>
      </div>
      <article className="admin-panel admin-table-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Pedido</th><th>Cliente</th><th>Zona</th><th>Productos</th><th>Total</th><th>Estado</th><th>Accion</th></tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.id}</strong></td>
                  <td>{order.client}</td>
                  <td><span className="admin-pill">{order.zone}</span></td>
                  <td>{order.items}</td>
                  <td className="admin-money">{order.total}</td>
                  <td><span className="admin-status admin-status--ok">{order.status}</span></td>
                  <td><button type="button" className="admin-link-button">Ver detalle</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  )
}

function Finance() {
  return (
    <div className="admin-view">
      <section className="admin-stat-cards admin-stat-cards--three">
        <article className="admin-panel admin-finance-card">
          <span><Icon name="trend" /></span>
          <p>Ingresos del mes</p>
          <strong>S/ 84,320.00</strong>
          <small>+18.4% vs mes anterior</small>
          <MiniSparkline />
        </article>
        <article className="admin-panel admin-finance-card">
          <span className="is-blue"><Icon name="money" /></span>
          <p>Pagos procesados</p>
          <strong>342 transacciones</strong>
          <div className="admin-payments"><span>Tarjeta <b>68%</b></span><span>Transferencia <b>22%</b></span><span>Efectivo <b>10%</b></span></div>
        </article>
        <article className="admin-panel admin-finance-card">
          <span className="is-red"><Icon name="x" /></span>
          <p>Reembolsos emitidos</p>
          <strong className="is-red-text">S/ 2,340.00</strong>
          <small>12 reembolsos este mes</small>
        </article>
      </section>
      <section className="admin-panel admin-placeholder">
        <h3>Transacciones</h3>
        <p>Tabla de transacciones y pagos.</p>
      </section>
    </div>
  )
}

function Cancellations() {
  const columns = [
    { title: 'Solicitadas', count: 5, color: '#ef4444' },
    { title: 'En proceso', count: 3, color: '#f59e0b' },
    { title: 'Completadas hoy', count: 8, color: '#2e7d32' },
  ]

  return (
    <div className="admin-view">
      <div className="admin-section-title"><h3>Cancelaciones y reembolsos</h3></div>
      <section className="admin-grid admin-grid--three">
        {columns.map((column) => (
          <article className="admin-panel" key={column.title}>
            <div className="admin-panel__header">
              <h3>{column.title}</h3>
              <span className="admin-count" style={{ backgroundColor: column.color }}>{column.count}</span>
            </div>
            <div className="admin-cancel-list">
              {Array.from({ length: Math.min(column.count, 3) }).map((_, index) => (
                <div key={`${column.title}-${index}`}>Solicitud de cancelacion #{1000 + index}</div>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}

function AIQueries() {
  return (
    <div className="admin-view">
      <section className="admin-stat-cards admin-stat-cards--three">
        {[
          ['bot', 'Consultas este mes', '847', '+12.3% vs mes anterior', '#2563eb'],
          ['trend', 'Top tema', 'Fungicidas', '34% de consultas', '#7c3aed'],
          ['tag', 'Satisfaccion estimada', '94%', 'Excelente nivel', '#f59e0b'],
        ].map(([icon, label, value, hint, color]) => (
          <article className="admin-panel admin-stat-card" key={label}>
            <span style={{ color, backgroundColor: `${color}16` }}><Icon name={icon} /></span>
            <p>{label}</p>
            <strong>{value}</strong>
            <small>{hint}</small>
          </article>
        ))}
      </section>
      <section className="admin-panel admin-placeholder"><h3>Consultas recientes</h3><p>Tabla de consultas realizadas a la IA.</p></section>
      <section className="admin-panel admin-placeholder admin-placeholder--short"><h3>Preguntas mas frecuentes</h3><p>Nube de palabras con temas populares.</p></section>
    </div>
  )
}

function Settings() {
  const categories = ['General', 'Zonas', 'Notificaciones', 'Pagos', 'IA', 'Seguridad', 'API']

  return (
    <div className="admin-settings">
      <aside className="admin-settings__nav">
        {categories.map((category, index) => (
          <button type="button" className={index === 0 ? 'is-active' : ''} key={category}>
            <Icon name={index === 0 ? 'settings' : index === 1 ? 'map' : index === 4 ? 'bot' : 'grid'} />
            {category}
          </button>
        ))}
      </aside>
      <section className="admin-panel admin-settings__form">
        <h3>Configuracion general</h3>
        <label>Nombre de la empresa<input defaultValue="Kendall Crop Chemical" /></label>
        <label>Color primario<span className="admin-color-field"><input type="color" defaultValue="#2e7d32" />#2E7D32</span></label>
        <label>Moneda<input defaultValue="S/ Soles peruanos" disabled /></label>
        <label>Idioma<input defaultValue="Espanol" disabled /></label>
      </section>
    </div>
  )
}

export default function AdminPrincipal({ onLogout }: AdminPrincipalProps) {
  const [section, setSection] = useState<AdminSection>('dashboard')
  const [selectedZone, setSelectedZone] = useState<Zone>('all')

  const title = useMemo(() => {
    const item = navGroups.flatMap((group) => group.items).find((navItem) => navItem.section === section)
    return item?.label ?? 'Dashboard'
  }, [section])

  function renderSection() {
    if (section === 'dashboard') return <Dashboard selectedZone={selectedZone} />
    if (section === 'reports') return <Reports selectedZone={selectedZone} />
    if (section === 'zones') return <ZoneView />
    if (section === 'clients') return <Clients />
    if (section === 'employees') return <Employees />
    if (section === 'inventory') return <Inventory />
    if (section === 'warehouse') return <WarehouseRequests />
    if (section === 'orders') return <Orders />
    if (section === 'finance') return <Finance />
    if (section === 'cancellations') return <Cancellations />
    if (section === 'ai') return <AIQueries />
    return <Settings />
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-profile">
          <div className="admin-avatar">AG</div>
          <div>
            <h1>Admin General</h1>
            <strong>Administrador</strong>
            <p>Todas las zonas</p>
          </div>
        </div>

        <nav className="admin-nav">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p>{group.label}</p>
              {group.items.map((item) => (
                <button
                  type="button"
                  className={section === item.section ? 'admin-nav__item admin-nav__item--active' : 'admin-nav__item'}
                  onClick={() => setSection(item.section)}
                  key={item.section}
                >
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                  {item.badge && <b className={item.tone ? `admin-nav__badge admin-nav__badge--${item.tone}` : 'admin-nav__badge'}>{item.badge}</b>}
                </button>
              ))}
            </div>
          ))}
          <button type="button" className="admin-nav__item admin-nav__logout" onClick={onLogout}>
            <Icon name="x" />
            <span>Cerrar sesion</span>
          </button>
        </nav>

        <footer>KENDALL<span>v1.0.0</span></footer>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h2>{title}</h2>
            <p>Miercoles, 21 de mayo 2026</p>
          </div>

          <div className="admin-zone-switch" role="tablist" aria-label="Seleccionar zona">
            {(Object.keys(zoneLabels) as Zone[]).map((zone) => (
              <button
                type="button"
                className={selectedZone === zone ? 'is-active' : ''}
                onClick={() => setSelectedZone(zone)}
                key={zone}
              >
                {zoneLabels[zone]}
              </button>
            ))}
          </div>

          <div className="admin-header__actions">
            <button type="button"><Icon name="calendar" />1 may - 21 may 2026</button>
            <button type="button" className="admin-export"><Icon name="download" />Exportar reporte</button>
            <button type="button" className="admin-bell" aria-label="Notificaciones"><Icon name="bell" /></button>
            <div className="admin-avatar admin-avatar--small">AG</div>
          </div>
        </header>

        <div className="admin-content">{renderSection()}</div>
      </main>
    </div>
  )
}
