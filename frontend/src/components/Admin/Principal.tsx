import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import './Principal.css'
import CrearProducto from './CrearProducto.tsx'
import Empleados from './Empleados'
import InventarioGlobal from './Inventario_Global'
import Otros from './Otros'
import Solicitudes from './Solicitudes'
import Usuarios from './Usuarios'
import { formatCurrency, PedidosService, ProductosService, UsuariosService } from '../../api'
import type { Pedido, Producto, Usuario } from '../../api'
import {
	IBell,
	IBox,
	IClipboard,
	IChevronDown,
	IGrid,
	ILeaf,
	ILogOut,
	IMapPin,
	IMenu,
	ITrendUp,
	IUsers,
	IDownload,
	IWarehouse,
} from './figmaIcons'

type AdminSection = 'dashboard' | 'productos' | 'empleados' | 'inventario' | 'solicitudes' | 'clientes' | 'otros'

type AdminPrincipalProps = {
	onLogout?: () => void
}

function NavItem({ icon, label, badge, active, onClick }: { icon: ReactNode; label: string; badge?: string; active?: boolean; onClick?: () => void }) {
	return (
		<li className={`admin-nav__item ${active ? 'admin-nav__item--active' : ''}`}>
			<button type="button" className="admin-nav__link admin-nav__link--button" onClick={onClick}>
				<span className="admin-nav__icon">{icon}</span>
				<span className="admin-nav__label">{label}</span>
				{badge && <span className="admin-nav__badge">{badge}</span>}
			</button>
		</li>
	)
}

function AnimatedNumber({ value, formatter = (n: number) => String(n), duration = 700 }: { value: number; formatter?: (n: number) => string; duration?: number }) {
	const [displayValue, setDisplayValue] = useState(value)

	useEffect(() => {
		const shouldReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
		if (shouldReduceMotion) {
			setDisplayValue(value)
			return
		}

		const start = displayValue
		const diff = value - start
		if (diff === 0) {
			return
		}

		let animationFrame = 0
		const startedAt = performance.now()

		const animate = (currentTime: number) => {
			const elapsed = currentTime - startedAt
			const progress = Math.min(elapsed / duration, 1)
			const eased = 1 - (1 - progress) * (1 - progress)
			setDisplayValue(Math.round(start + diff * eased))

			if (progress < 1) {
				animationFrame = window.requestAnimationFrame(animate)
			}
		}

		animationFrame = window.requestAnimationFrame(animate)
		return () => window.cancelAnimationFrame(animationFrame)
	}, [value])

	return <>{formatter(displayValue)}</>
}

function MetricCard({ icon, label, value, change, trend, color }: { icon: ReactNode; label: string; value: number; change: string; trend?: 'up' | 'down'; color?: string }) {
	return (
		<div className={`admin-metric-card card border-0 shadow-sm ${color ? `admin-metric-card--${color}` : ''}`}>
			<div className="admin-metric-card__icon">{icon}</div>
			<div className="admin-metric-card__details">
				<p className="admin-metric-card__label">{label}</p>
				<p className="admin-metric-card__value"><AnimatedNumber value={value} formatter={(n) => n.toLocaleString('es-PE')} /></p>
				<p className={`admin-metric-card__change ${trend ? `admin-metric-card__change--${trend}` : ''}`}>{change}</p>
			</div>
		</div>
	)
}

const sectionTitles: Record<AdminSection, { title: string; subtitle: string }> = {
	dashboard: { title: 'Dashboard', subtitle: 'Vista general con indicadores, accesos rápidos y alertas operativas.' },
	empleados: { title: 'Empleados', subtitle: 'Lista y administración de personal con acciones de mantenimiento.' },
	inventario: { title: 'Inventario global', subtitle: 'Stock, alertas y movimientos para mantener el catálogo controlado.' },
	solicitudes: { title: 'Solicitudes', subtitle: 'Aprobación de usuarios inactivos y registro de nuevas solicitudes.' },
	clientes: { title: 'Usuarios', subtitle: 'Gestión de clientes y cuentas del sistema.' },
	otros: { title: 'Zonas y almacenes', subtitle: 'Configuración administrativa de ubicación y depósitos.' },
	productos: { title: 'Productos', subtitle: 'Alta, edición y control del catálogo de productos.' },
}

function getCategoriaNombre(product: Producto): string {
	if (typeof product.categoria === 'string') {
		return product.categoria
	}

	return product.categoria?.nombre ?? 'Sin categoría'
}

export default function AdminPrincipal({ onLogout }: AdminPrincipalProps) {
	const [section, setSection] = useState<AdminSection>('dashboard')
	const [usuarios, setUsuarios] = useState<Usuario[]>([])
	const [productos, setProductos] = useState<Producto[]>([])
	const [pedidosDia, setPedidosDia] = useState<Pedido[]>([])
	const [pendingRequestsCount, setPendingRequestsCount] = useState(0)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	const hasRole = (user: Usuario, roles: string[]) => roles.includes((user.rol || '').toUpperCase())
	const isActive = (user: Usuario) => (user.estado || '').toUpperCase() === 'ACTIVO'

	const loadData = async () => {
		try {
			setLoading(true)
			const [usuariosData, productosData, inactivosData, pedidosDiaData] = await Promise.all([
				UsuariosService.getUsuarios(),
				ProductosService.getProductos(),
				UsuariosService.getUsuariosPorEstado('INACTIVO'),
				PedidosService.getPedidosDia().catch(() => []),
			])

			setUsuarios(usuariosData || [])
			setProductos(productosData || [])
			setPendingRequestsCount((inactivosData || []).filter((user) => user.rol === 'EMPLEADO').length)
			setPedidosDia(pedidosDiaData || [])
			setError(null)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error cargando datos')
			console.error('Error loading admin data:', err)
		} finally {
			setLoading(false)
		}
	}

	useEffect(() => {
		loadData()
	}, [])

	const totalUsers = usuarios.length
	const totalProducts = productos.length
	const clientesActivos = usuarios.filter((user) => hasRole(user, ['CLIENTE']) && isActive(user)).length
	const activeEmployees = usuarios.filter((user) => hasRole(user, ['EMPLEADO', 'ADMIN']) && isActive(user)).length
	const lowStockItems = productos.filter((product) => Number(product.stock ?? 0) < 10).length
	const criticalProducts = productos.filter((product) => Number(product.stock ?? 0) < 10).slice(0, 3)
	const pendingRequests = pendingRequestsCount
	const pedidosValidosDia = pedidosDia.filter((pedido) => !['CANCELADO', 'SOLICITUD_CANCELACION'].includes((pedido.estado || '').toUpperCase()))
	const ventasDia = pedidosValidosDia.reduce((total, pedido) => total + Number(pedido.total || 0), 0)
	const clientesNuevosMes = usuarios.filter((user) => {
		if (!hasRole(user, ['CLIENTE']) || !isActive(user) || !user.creadoEn) {
			return false
		}

		const created = new Date(user.creadoEn)
		const now = new Date()
		return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear()
	}).length

	const categoriasDistribucion = useMemo(() => {
		if (productos.length === 0) {
			return [] as Array<{ label: string; count: number; pct: number; tone: 'green' | 'blue' | 'amber' | 'purple' | 'pink' }>
		}

		const totalsByCategory = new Map<string, number>()
		productos.forEach((producto) => {
			const categoria = getCategoriaNombre(producto)
			totalsByCategory.set(categoria, (totalsByCategory.get(categoria) || 0) + 1)
		})

		const tones: Array<'green' | 'blue' | 'amber' | 'purple' | 'pink'> = ['green', 'blue', 'amber', 'purple', 'pink']
		return Array.from(totalsByCategory.entries())
			.sort((a, b) => b[1] - a[1])
			.slice(0, 5)
			.map(([label, count], index) => ({
				label,
				count,
				pct: Math.round((count / productos.length) * 100),
				tone: tones[index] || 'green',
			}))
	}, [productos])

	const activityFeed = [
		{ label: `Nuevo cliente registrado: ${clientesActivos > 0 ? 'Cliente activo' : 'Sin novedades'}`, value: `${clientesActivos} clientes activos`, time: 'Hace 5 min', icon: 'person-plus', tone: 'green' },
		{ label: 'Stock bajo detectado en inventario', value: `${lowStockItems} productos con alerta`, time: 'Hace 18 min', icon: 'exclamation-triangle', tone: 'red' },
		{ label: 'Solicitud aprobada por administración', value: `${pendingRequests} pendientes por revisar`, time: 'Hace 42 min', icon: 'check-circle', tone: 'blue' },
		{ label: 'Pedidos operativos del día', value: `${pedidosValidosDia.length} pedidos en flujo`, time: 'Hace 1 h', icon: 'truck', tone: 'amber' },
		{ label: 'Inventario sincronizado correctamente', value: `${totalProducts} productos disponibles`, time: 'Hace 2 h', icon: 'box-seam', tone: 'green' },
	]

	const dashboard = (
		<div className="admin-dashboard-home">
			<section className="admin-metrics">
				<MetricCard icon={<i className="bi bi-people-fill" aria-hidden="true" />} label="Clientes totales" value={clientesActivos} change="Clientes activos del sistema" trend="up" color="green" />
				<MetricCard icon={<i className="bi bi-clipboard2-check" aria-hidden="true" />} label="Solicitudes pendientes" value={pendingRequests} change="Empleados inactivos por revisar" trend="down" color="blue" />
				<MetricCard icon={<i className="bi bi-boxes" aria-hidden="true" />} label="Productos registrados" value={totalProducts} change={`${lowStockItems} con alerta de stock`} trend="up" color="orange" />
				<MetricCard icon={<i className="bi bi-person-badge" aria-hidden="true" />} label="Personal activo" value={activeEmployees} change="Admins y empleados ACTIVO" trend="up" color="purple" />
			</section>

			<section className="admin-panels admin-panels--top">
				<div className="admin-panel card border-0 shadow-sm admin-panel--activity">
					<div className="admin-panel__header">
						<div>
							<p className="admin-panel__eyebrow"><i className="bi bi-activity" aria-hidden="true" /> Actividad reciente</p>
							<h3>Actividad reciente</h3>
						</div>
					</div>
					<div className="admin-activity-list">
						{activityFeed.map((item) => (
							<article key={item.label} className={`admin-activity-item admin-activity-item--${item.tone}`}>
								<span className="admin-activity-item__icon"><i className={`bi bi-${item.icon}`} aria-hidden="true" /></span>
								<div>
									<strong>{item.label}</strong>
									<p>{item.value}</p>
								</div>
								<small>{item.time}</small>
							</article>
						))}
					</div>
				</div>

				<div className="admin-panel card border-0 shadow-sm admin-panel--quick">
					<div className="admin-panel__header">
						<div>
							<p className="admin-panel__eyebrow"><i className="bi bi-lightning-charge" aria-hidden="true" /> Accesos rápidos</p>
							<h3>Accesos rápidos</h3>
						</div>
					</div>
					<div className="admin-quick-grid">
						{[
							{ label: 'Nuevo cliente', icon: 'person-plus', section: 'clientes' as const, tone: 'green' },
							{ label: 'Solicitudes', icon: 'clipboard2-check', section: 'solicitudes' as const, tone: 'blue' },
							{ label: 'Inventario', icon: 'boxes', section: 'inventario' as const, tone: 'amber' },
							{ label: 'Empleados', icon: 'people', section: 'empleados' as const, tone: 'purple' },
						].map((shortcut) => (
							<button key={shortcut.label} type="button" className="admin-quick-card" onClick={() => setSection(shortcut.section)}>
								<span className={`admin-quick-card__icon admin-quick-card__icon--${shortcut.tone}`}><i className={`bi bi-${shortcut.icon}`} aria-hidden="true" /></span>
								<strong>{shortcut.label}</strong>
							</button>
						))}
					</div>
				</div>
			</section>

			<section className="admin-panels admin-panels--bottom">
				<div className="admin-panel card border-0 shadow-sm admin-panel--stock">
					<div className="admin-panel__header">
						<div>
							<p className="admin-panel__eyebrow"><i className="bi bi-exclamation-triangle" aria-hidden="true" /> Alertas de stock</p>
							<h3>Alertas de stock</h3>
						</div>
						<button type="button" className="btn btn-success btn-sm rounded-pill" onClick={() => setSection('inventario')}>
							<span>Ver inventario</span>
						</button>
					</div>
					{criticalProducts.length > 0 ? (
						<div className="admin-alert-list">
							{criticalProducts.map((product) => (
								<div key={product.id} className="admin-alert-item">
									<div>
										<strong>{product.nombre ?? 'Producto sin nombre'}</strong>
										<p>{getCategoriaNombre(product)} · {Number(product.stock ?? 0)} unidades</p>
									</div>
									<span className={`admin-status-badge ${Number(product.stock ?? 0) <= 3 ? 'admin-status-badge--critical' : 'admin-status-badge--warning'}`}>
										{Number(product.stock ?? 0) <= 3 ? 'crítico' : 'bajo'}
									</span>
								</div>
							))}
						</div>
					) : (
						<div className="alert alert-light border mb-0">No hay alertas críticas por ahora.</div>
					)}
				</div>

				<div className="admin-panel card border-0 shadow-sm admin-panel--distribution">
					<div className="admin-panel__header">
						<div>
							<p className="admin-panel__eyebrow"><i className="bi bi-pie-chart" aria-hidden="true" /> Distribución de inventario</p>
							<h3>Distribución de inventario</h3>
						</div>
					</div>
					<div className="admin-distribution-list">
						{categoriasDistribucion.length > 0 ? categoriasDistribucion.map((categoria) => (
							<div key={categoria.label} className="admin-distribution-item">
								<div className="admin-distribution-item__head">
									<span>{categoria.label}</span>
									<strong>{categoria.pct}%</strong>
								</div>
								<div className="admin-distribution-item__track">
									<div className={`admin-distribution-item__bar admin-distribution-item__bar--${categoria.tone}`} style={{ width: `${Math.max(6, categoria.pct)}%` }} />
								</div>
							</div>
						)) : <div className="text-muted small">Sin datos de categorías para mostrar.</div>}
					</div>
				</div>

				<div className="admin-panel card border-0 shadow-sm admin-panel--summary">
					<div className="admin-panel__header">
						<div>
							<p className="admin-panel__eyebrow"><i className="bi bi-calendar-range" aria-hidden="true" /> Resumen del periodo</p>
							<h3>Resumen del periodo</h3>
						</div>
					</div>
					<div className="admin-summary-stack">
						<div className="admin-summary-chip admin-summary-chip--green">
							<IWarehouse s={18} />
							<div>
								<strong><AnimatedNumber value={pedidosValidosDia.length} formatter={(n) => n.toLocaleString('es-PE')} /></strong>
								<span>Pedidos</span>
							</div>
						</div>
						<div className="admin-summary-chip admin-summary-chip--blue">
							<ITrendUp s={18} />
							<div>
								<strong><AnimatedNumber value={Math.round(ventasDia)} formatter={(n) => formatCurrency(n)} /></strong>
								<span>Ventas</span>
							</div>
						</div>
						<div className="admin-summary-chip admin-summary-chip--purple">
							<IUsers s={18} />
							<div>
								<strong><AnimatedNumber value={clientesNuevosMes} formatter={(n) => n.toLocaleString('es-PE')} /></strong>
								<span>Clientes nuevos</span>
							</div>
						</div>
					</div>
				</div>
			</section>
		</div>
	)

	const navItems = {
		principal: [
			{ icon: <IGrid s={18} />, label: 'Dashboard', section: 'dashboard' as const },
			{ icon: <IClipboard s={18} />, label: 'Solicitudes', badge: String(pendingRequests), section: 'solicitudes' as const },
		],
		gestion: [
			{ icon: <IUsers s={18} />, label: 'Usuarios', badge: String(totalUsers), section: 'clientes' as const },
			{ icon: <IBox s={18} />, label: 'Productos', badge: String(totalProducts), section: 'productos' as const },
			{ icon: <IMapPin s={18} />, label: 'Zonas y almacenes', section: 'otros' as const },
			{ icon: <IUsers s={18} />, label: 'Empleados', badge: String(activeEmployees), section: 'empleados' as const },
			{ icon: <IWarehouse s={18} />, label: 'Inventario global', badge: String(totalProducts), section: 'inventario' as const },
		],
	}

	return (
		<div className="admin-dashboard">
			<aside className="admin-sidebar">
				<div className="admin-sidebar__header">
					<div className="admin-sidebar__logo">
						<div className="admin-sidebar__avatar bg-success-subtle text-success-emphasis">
							<ILeaf s={18} />
						</div>
						<div>
							<p className="admin-sidebar__name">Kendall Admin</p>
							<p className="admin-sidebar__role">Panel administrativo</p>
						</div>
					</div>
					<button className="admin-sidebar__toggle" type="button" aria-label="Alternar navegación">
						<IMenu s={20} />
					</button>
				</div>

				<nav className="admin-nav">
					<div className="admin-nav__section">
						<p className="admin-nav__title">Principal</p>
						<ul className="admin-nav__list">
							{navItems.principal.map((item) => (
								<NavItem key={item.label} icon={item.icon} label={item.label} badge={item.badge} active={section === item.section} onClick={() => setSection(item.section)} />
							))}
						</ul>
					</div>

					<div className="admin-nav__section">
						<p className="admin-nav__title">Gestión</p>
						<ul className="admin-nav__list">
							{navItems.gestion.map((item) => (
								<NavItem key={item.label} icon={item.icon} label={item.label} badge={item.badge} active={section === item.section} onClick={() => setSection(item.section)} />
							))}
						</ul>
					</div>
				</nav>

				<div className="admin-sidebar__footer">
					<p>KENDALL</p>
					<p>ERP / CRM</p>
					{onLogout && (
						<button
							type="button"
							className="btn btn-outline-light btn-sm rounded-pill admin-sidebar__logout"
							onClick={() => {
								if (confirm('¿Deseas cerrar sesión?')) {
									onLogout()
								}
							}}
						>
							<ILogOut s={14} />
							<span>Cerrar sesión</span>
						</button>
					)}
				</div>
			</aside>

			<main className="admin-main">
				<header className="admin-header">
					<div className="admin-header__left">
						<nav className="admin-breadcrumb" aria-label="breadcrumb">
							<span>Inicio</span>
							<span>{sectionTitles[section].title}</span>
						</nav>
						<h1>{sectionTitles[section].title}</h1>
						<p>{sectionTitles[section].subtitle}</p>
					</div>

					<div className="admin-header__right">
						<select className="form-select form-select-sm admin-header__select">
							<option>Este mes</option>
							<option>Últimos 30 días</option>
							<option>Este año</option>
						</select>
						<button type="button" className="btn btn-success admin-header__btn admin-header__btn--export">
							<IDownload s={15} />
							<span className="ms-2">Exportar reporte</span>
						</button>
						<button type="button" className="admin-header__notification btn btn-light border" aria-label="Notificaciones">
							<IBell s={18} />
							<span className="admin-header__badge">1</span>
						</button>
						<button type="button" className="admin-header__profile">
							<div className="admin-header__avatar bg-success-subtle text-success-emphasis">SA</div>
							<div className="admin-header__profile-text">
								<strong>Superadmin</strong>
								<small>Administrador</small>
							</div>
							<IChevronDown s={14} />
						</button>
					</div>
				</header>

				<div className="admin-content">
					{section === 'dashboard' ? (
						loading ? <div className="alert alert-light border shadow-sm mb-0">Cargando dashboard...</div> : error ? <div className="alert alert-danger mb-0">Error: {error}</div> : dashboard
					) : (
						<>
							{section === 'empleados' && <Empleados />}
							{section === 'productos' && <CrearProducto onCreated={loadData} />}
							{section === 'otros' && <Otros />}
							{section === 'inventario' && <InventarioGlobal />}
							{section === 'solicitudes' && <Solicitudes />}
							{section === 'clientes' && <Usuarios />}
						</>
					)}
				</div>
			</main>
		</div>
	)
}
