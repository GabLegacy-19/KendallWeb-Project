import type { ReactNode } from 'react'
import { useState } from 'react'
import './Principal.css'

type EmployeePrincipalProps = {
	onLogout?: () => void
}

type DashboardSection = 'resumen' | 'productos' | 'pedidos' | 'cancelaciones' | 'chats' | 'reposicion'

const metrics = [
  { label: 'Pedidos recibidos hoy', value: '24', hint: '6 mas que ayer', tone: 'green' },
  { label: 'Ventas del dia', value: 'S/ 2227.00', hint: '12% vs ayer', tone: 'green' },
  { label: 'Pendientes de alistar', value: '8', hint: 'Mas urgente: hace 45 min', tone: 'amber' },
  { label: 'En proceso de cancelacion', value: '3', hint: 'Requieren atencion', tone: 'red' },
]

const orders = [
  { id: '#KCC-0847', client: 'Juan Perez', items: '4 items', total: 'S/ 380.50', status: 'Nuevo' },
  { id: '#KCC-0846', client: 'Maria Gonzalez', items: '2 items', total: 'S/ 245.00', status: 'Alistando' },
  { id: '#KCC-0845', client: 'Carlos Rojas', items: '1 item', total: 'S/ 92.50', status: 'En ruta' },
]

const messages = [
  { name: 'Juan Perez', time: '10:45 AM', text: '¿A qué hora llega mi pedido?' },
  { name: 'Maria Gonzalez', time: '10:30 AM', text: 'Gracias por la atencion de ayer.' },
  { name: 'Carlos Rojas', time: '09:15 AM', text: '¿Tiene stock del producto?' },
]

const products = [
  { name: 'Amistar Xtra 280 SC', stock: '12 unidades', status: 'Disponible' },
  { name: 'Roundup Max', stock: '8 unidades', status: 'Bajo stock' },
  { name: 'Urea 46%', stock: '15 unidades', status: 'Disponible' },
]

function SidebarIcon({ children }: { children: ReactNode }) {
	return <span className="emp-side-icon">{children}</span>
}

function Card({ label, value, hint, tone }: { label: string; value: string; hint: string; tone: string }) {
	return (
		<article className={`emp-metric emp-metric--${tone}`}>
			<p>{label}</p>
			<strong>{value}</strong>
			<span>{hint}</span>
		</article>
	)
}

export default function EmployeePrincipal({ onLogout }: EmployeePrincipalProps) {
	const [section, setSection] = useState<DashboardSection>('resumen')

	return (
		<div className="emp-shell">
			<aside className="emp-sidebar">
				<div className="emp-profile">
					<div className="emp-avatar">CM</div>
					<div>
						<h1>Carlos Mendoza</h1>
						<p>Empleado de ventas</p>
						<span>Áncash</span>
					</div>
				</div>

				<nav className="emp-nav">
					<button type="button" className={section === 'resumen' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('resumen')}><SidebarIcon>◫</SidebarIcon>Resumen del dia</button>
					<button type="button" className={section === 'productos' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('productos')}><SidebarIcon>▣</SidebarIcon>Productos</button>
					<button type="button" className={section === 'pedidos' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('pedidos')}><SidebarIcon>🛒</SidebarIcon>Pedidos del dia <span className="emp-badge">8 pendientes</span></button>
					<button type="button" className={section === 'cancelaciones' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('cancelaciones')}><SidebarIcon>⟳</SidebarIcon>En proceso / Cancelaciones <span className="emp-badge emp-badge--warn">3</span></button>
					<button type="button" className={section === 'chats' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('chats')}><SidebarIcon>▢</SidebarIcon>Chats con clientes <span className="emp-badge emp-badge--alert">5 sin leer</span></button>
					<button type="button" className={section === 'reposicion' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('reposicion')}><SidebarIcon>⌂</SidebarIcon>Solicitar reposicion</button>
				</nav>

				<div className="emp-sidebar-footer">
					<button type="button" className="emp-logout" onClick={onLogout}>Cerrar sesión</button>
					<div className="emp-brand">KENDALL</div>
				</div>
			</aside>

			<main className="emp-main">
				<header className="emp-topbar">
					<div>
						<h2>Resumen del dia</h2>
						<p>Miercoles, 20 de mayo 2026 — Zona: Áncash</p>
					</div>
					<div className="emp-topbar__actions">
						<label className="emp-search">
							<span>⌕</span>
							<input placeholder="Buscar pedido, cliente..." />
						</label>
						<button type="button" className="emp-location">Áncash</button>
						<div className="emp-avatar emp-avatar--small">CM</div>
					</div>
				</header>

				{section === 'resumen' && (
					<>
						<section className="emp-metrics">
							{metrics.map((metric) => <Card key={metric.label} {...metric} />)}
						</section>

						<section className="emp-panels">
							<div className="emp-panel emp-panel--wide">
								<div className="emp-panel__header">
									<h3>Ultimos pedidos</h3>
									<button type="button">Ver todos →</button>
								</div>
								<table className="emp-table">
									<thead>
										<tr>
											<th>Pedido</th>
											<th>Cliente</th>
											<th>Productos</th>
											<th>Total</th>
											<th>Estado</th>
											<th>Accion</th>
										</tr>
									</thead>
									<tbody>
										{orders.map((order) => (
											<tr key={order.id}>
												<td>{order.id}</td>
												<td>{order.client}</td>
												<td>{order.items}</td>
												<td>{order.total}</td>
												<td><span className="emp-status">{order.status}</span></td>
												<td><button type="button" className="emp-link-button">Ver detalle</button></td>
											</tr>
										))}
									</tbody>
								</table>
							</div>

							<div className="emp-panel">
								<div className="emp-panel__header">
									<h3>Mensajes de clientes</h3>
									<span className="emp-counter">5</span>
								</div>
								<div className="emp-message-list">
									{messages.map((message) => (
										<article key={message.name} className="emp-message">
											<div className="emp-message__avatar">{message.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
											<div>
												<h4>{message.name}</h4>
												<p>{message.text}</p>
											</div>
											<span>{message.time}</span>
										</article>
									))}
								</div>
							</div>
						</section>
					</>
				)}

				{section === 'productos' && (
					<section className="emp-panel">
						<div className="emp-panel__header"><h3>Catalogo interno</h3><button type="button">Agregar producto</button></div>
						<div className="emp-product-grid">
							{products.map((product) => (
								<article key={product.name} className="emp-product-card">
									<h4>{product.name}</h4>
									<p>{product.stock}</p>
									<span>{product.status}</span>
								</article>
							))}
						</div>
					</section>
				)}

				{section === 'pedidos' && (
					<section className="emp-panel">
						<h3>Pedidos del dia</h3>
						<p>8 pedidos pendientes de alistar.</p>
					</section>
				)}

				{section === 'cancelaciones' && (
					<section className="emp-panel">
						<h3>En proceso de cancelacion</h3>
						<p>3 pedidos requieren atencion prioritaria.</p>
					</section>
				)}

				{section === 'chats' && (
					<section className="emp-panel">
						<h3>Chats con clientes</h3>
						<p>Abre conversaciones y responde dudas de clientes.</p>
					</section>
				)}

				{section === 'reposicion' && (
					<section className="emp-panel">
						<h3>Solicitar reposicion</h3>
						<p>Panel mock para pedir reposicion de inventario.</p>
					</section>
				)}
			</main>
		</div>
	)
}
