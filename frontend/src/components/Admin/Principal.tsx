import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import './Principal.css'
import CrearProducto from './CrearProducto.tsx'
import Empleados from './Empleados'
import InventarioGlobal from './Inventario_Global'
import Otros from './Otros'
import Solicitudes from './Solicitudes'
import Usuarios from './Usuarios'
import { ProductosService, UsuariosService } from '../../api'
import type { Producto, Usuario } from '../../api'
import {
	IAlert,
	IBell,
	IBox,
	IClipboard,
	IChevronDown,
	IGrid,
	ILeaf,
	ILogOut,
	IMapPin,
	IMenu,
	IPlus,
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

function MetricCard({ icon, label, value, change, trend, color }: { icon: ReactNode; label: string; value: number; change: string; trend?: 'up' | 'down'; color?: string }) {
	return (
		<div className={`admin-metric-card card border-0 shadow-sm ${color ? `admin-metric-card--${color}` : ''}`}>
			<div className="admin-metric-card__icon">{icon}</div>
			<div className="admin-metric-card__details">
				<p className="admin-metric-card__label">{label}</p>
				<p className="admin-metric-card__value">{value}</p>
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
	const [pendingRequestsCount, setPendingRequestsCount] = useState(0)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	const loadData = async () => {
		try {
			setLoading(true)
			const [usuariosData, productosData, inactivosData] = await Promise.all([
				UsuariosService.getUsuarios(),
				ProductosService.getProductos(),
				UsuariosService.getUsuariosPorEstado('INACTIVO'),
			])

			setUsuarios(usuariosData || [])
			setProductos(productosData || [])
			setPendingRequestsCount((inactivosData || []).filter((user) => user.rol === 'EMPLEADO').length)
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
	const activeEmployees = usuarios.filter((employee) => employee.rol === 'EMPLEADO' && employee.estado === 'ACTIVO').length
	const lowStockItems = productos.filter((product) => Number(product.stock ?? 0) < 10).length
	const criticalProducts = productos.filter((product) => Number(product.stock ?? 0) < 10).slice(0, 3)
	const pendingRequests = pendingRequestsCount

	const activityFeed = [
		{ label: 'Nuevo cliente registrado', value: `${totalUsers} cuentas activas`, time: 'Hace unos minutos', icon: 'person-plus' },
		{ label: 'Solicitudes pendientes', value: `${pendingRequests} registros inactivos`, time: 'En revisión', icon: 'clipboard-check' },
		{ label: 'Productos con alerta', value: `${lowStockItems} ítems por revisar`, time: 'Actualizado ahora', icon: 'exclamation-triangle' },
	]

	const dashboard = (
		<div className="admin-dashboard-home">
			<section className="admin-hero card border-0 shadow-sm">
				<div className="admin-hero__copy">
					<p className="admin-hero__eyebrow">Control center</p>
					<h2>Operación general del admin</h2>
					<p>Accede a métricas, alertas y módulos de gestión desde una sola vista. La navegación conserva la lógica actual y solo cambia la capa visual.</p>
					<div className="admin-hero__actions">
						<button type="button" className="btn btn-success btn-sm rounded-pill" onClick={() => setSection('productos')}>
							<IPlus s={14} />
							<span className="ms-2">Nuevo producto</span>
						</button>
						<button type="button" className="btn btn-outline-success btn-sm rounded-pill" onClick={() => setSection('solicitudes')}>
							<IClipboard s={14} />
							<span className="ms-2">Ver solicitudes</span>
						</button>
					</div>
				</div>
				<div className="admin-hero__status">
					<div className="admin-hero__status-card">
						<span>Periodo activo</span>
						<strong>Este mes</strong>
					</div>
					<div className="admin-hero__status-card admin-hero__status-card--accent">
						<span>Solicitudes</span>
						<strong>{pendingRequests}</strong>
					</div>
				</div>
			</section>

			<section className="admin-metrics">
				<MetricCard icon={<IUsers s={20} />} label="Usuarios totales" value={totalUsers} change="Incluye clientes, empleados y administradores" trend="up" color="blue" />
				<MetricCard icon={<IBox s={20} />} label="Productos totales" value={totalProducts} change="Inventario visible para el panel" trend="up" color="green" />
				<MetricCard icon={<IUsers s={20} />} label="Empleados activos" value={activeEmployees} change="Registros con estado ACTIVO" trend="up" color="purple" />
				<MetricCard icon={<IClipboard s={20} />} label="Solicitudes pendientes" value={pendingRequests} change="Empleados inactivos por revisar" trend="up" color="orange" />
				<MetricCard icon={<IAlert s={20} />} label="Productos con alerta" value={lowStockItems} change="Stock menor a 10 unidades" trend="down" color="red" />
			</section>

			<section className="admin-panels">
				<div className="admin-panel card border-0 shadow-sm">
					<div className="admin-panel__header">
						<div>
							<p className="admin-panel__eyebrow">Actividad reciente</p>
							<h3>Señales operativas</h3>
						</div>
						<button type="button" className="btn btn-outline-secondary btn-sm rounded-pill" onClick={() => setSection('inventario')}>
							<IWarehouse s={14} />
							<span className="ms-2">Abrir inventario</span>
						</button>
					</div>
					<div className="admin-activity-list">
						{activityFeed.map((item) => (
							<article key={item.label} className="admin-activity-item">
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

				<div className="admin-panel card border-0 shadow-sm">
					<div className="admin-panel__header">
						<div>
							<p className="admin-panel__eyebrow">Accesos rápidos</p>
							<h3>Módulos principales</h3>
						</div>
					</div>
					<div className="admin-quick-grid">
						{[
							{ label: 'Usuarios', icon: <IUsers s={18} />, section: 'clientes' as const },
							{ label: 'Solicitudes', icon: <IClipboard s={18} />, section: 'solicitudes' as const },
							{ label: 'Inventario', icon: <IBox s={18} />, section: 'inventario' as const },
							{ label: 'Empleados', icon: <IUsers s={18} />, section: 'empleados' as const },
						].map((shortcut) => (
							<button key={shortcut.label} type="button" className="admin-quick-card" onClick={() => setSection(shortcut.section)}>
								<span className="admin-quick-card__icon">{shortcut.icon}</span>
								<strong>{shortcut.label}</strong>
							</button>
						))}
					</div>
				</div>

				<div className="admin-panel card border-0 shadow-sm admin-panel--wide">
					<div className="admin-panel__header">
						<div>
							<p className="admin-panel__eyebrow">Alertas de stock</p>
							<h3>Productos por revisar</h3>
						</div>
						<span className="badge text-bg-warning rounded-pill">{lowStockItems} alertas</span>
					</div>
					{criticalProducts.length > 0 ? (
						<div className="admin-alert-list">
							{criticalProducts.map((product) => (
								<div key={product.id} className="admin-alert-item">
									<div>
										<strong>{product.nombre ?? 'Producto sin nombre'}</strong>
										<p>{getCategoriaNombre(product)}</p>
									</div>
									<span>{Number(product.stock ?? 0)} uds.</span>
								</div>
							))}
						</div>
					) : (
						<div className="alert alert-light border mb-0">No hay alertas críticas por ahora.</div>
					)}
				</div>

				<div className="admin-panel card border-0 shadow-sm admin-panel--compact">
					<div className="admin-panel__header">
						<div>
							<p className="admin-panel__eyebrow">Resumen del periodo</p>
							<h3>Actividad consolidada</h3>
						</div>
					</div>
					<div className="admin-summary-stack">
						<div className="admin-summary-chip admin-summary-chip--green">
							<IBox s={18} />
							<div>
								<strong>{totalProducts}</strong>
								<span>productos</span>
							</div>
						</div>
						<div className="admin-summary-chip admin-summary-chip--blue">
							<IUsers s={18} />
							<div>
								<strong>{totalUsers}</strong>
								<span>usuarios</span>
							</div>
						</div>
						<div className="admin-summary-chip admin-summary-chip--purple">
							<ITrendUp s={18} />
							<div>
								<strong>{activeEmployees}</strong>
								<span>empleados</span>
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
