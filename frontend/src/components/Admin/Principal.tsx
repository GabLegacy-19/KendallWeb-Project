import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import './Principal.css'
import CrearProducto from './CrearProducto'
import Empleados from './Empleados'
import InventarioGlobal from './Inventario_Global'
import Otros from './Otros'
import Solicitudes from './Solicitudes'
import Usuarios from './Usuarios'
import { UsuariosService, ProductosService } from '../../api'
import type { Usuario, Producto } from '../../api'

function DashboardIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
			<polyline points="9 22 9 12 15 12 15 22" />
		</svg>
	)
}

function ReportIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
			<polyline points="14 2 14 8 20 8" />
			<line x1="12" y1="13" x2="12" y2="17" />
			<line x1="8" y1="15" x2="8" y2="17" />
			<line x1="16" y1="15" x2="16" y2="17" />
		</svg>
	)
}

function InventoryIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
			<polyline points="3.27 6.96 12 12.01 20.73 6.96" />
			<line x1="12" y1="22.08" x2="12" y2="12" />
		</svg>
	)
}

function UserIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M20 21a8.8 8.8 0 0 0-16 0" />
			<circle cx="12" cy="8.5" r="3.5" />
		</svg>
	)
}

function BellIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
			<path d="M13.73 21a2 2 0 0 1-3.46 0" />
		</svg>
	)
}

function MenuIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<line x1="4" y1="6" x2="20" y2="6" />
			<line x1="4" y1="12" x2="20" y2="12" />
			<line x1="4" y1="18" x2="20" y2="18" />
		</svg>
	)
}

function FertilizerBagIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M6 21h12a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1h-1v-3a5 5 0 0 0-10 0v3H6a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1z" />
			<path d="M8 10V7a4 4 0 0 1 8 0v3" />
			<path d="M9 15h6" />
			<path d="M9 18h6" />
		</svg>
	)
}

function ChevronDownIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<polyline points="6 9 12 15 18 9" />
		</svg>
	)
}

function MetricCard({ icon, label, value, change, trend, color }: { icon: ReactNode; label: string; value: number; change: string; trend?: 'up' | 'down'; color?: string }) {
	return (
		<div className={`admin-metric-card ${color ? `admin-metric-card--${color}` : ''} ${trend ? `admin-metric-card--${trend}` : ''}`}>
			<div className="admin-metric-card__icon">{icon}</div>
			<div className="admin-metric-card__details">
				<p className="admin-metric-card__label">{label}</p>
				<p className="admin-metric-card__value">{value}</p>
				<p className="admin-metric-card__change">{change}</p>
			</div>
		</div>
	)
}

interface NavItemProps {
	icon: ReactNode
	label: string
	badge?: string
	active?: boolean
	onClick?: () => void
}

function NavItem({ icon, label, badge, active, onClick }: NavItemProps) {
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

// Main Admin Component
export default function AdminPrincipal() {
	const [section, setSection] = useState<'dashboard' | 'productos' | 'empleados' | 'inventario' | 'solicitudes' | 'clientes' | 'otros'>('dashboard')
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
			setPendingRequestsCount(
				(inactivosData || []).filter((user) => user.rol === 'EMPLEADO').length,
			)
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

	const sectionTitles = {
		dashboard: {
			title: 'Dashboard General',
			subtitle: 'Resumen operativo de ventas, inventario, solicitudes y clientes con beneficios.',
		},
		empleados: {
			title: 'Empleados',
			subtitle: 'Lista completa de empleados y eliminación de registros internos.',
		},
		inventario: {
			title: 'Inventario global',
			subtitle: 'Cantidad total, disponible y alertas de stock por producto o categoría.',
		},
		solicitudes: {
			title: 'Solicitudes',
			subtitle: 'Peticiones de registro de empleados pendientes de aprobación.',
		},
		clientes: {
			title: 'Usuarios',
			subtitle: 'Administra usuarios clientes en este panel.',
		},
		otros: {
			title: 'Zonas y almacenes',
			subtitle: 'Gestiona zonas y almacenes administrativos desde un solo lugar.',
		},
		productos: {
			title: 'Productos',
			subtitle: 'Crea y administra los productos disponibles en el catálogo.',
		},
	} as const

	const totalUsers = usuarios.length
	const totalProducts = productos.length
	const activeEmployees = usuarios.filter((employee) => employee.rol === 'EMPLEADO' && employee.estado === 'ACTIVO').length
	const lowStockItems = productos.filter((p) => (p.stock ?? 0) < 10).length
	const pendingRequests = pendingRequestsCount

	const renderSectionContent = () => {
		switch (section) {
			case 'empleados':
				return <Empleados />
			case 'productos':
				return <CrearProducto onCreated={loadData} />
			case 'otros':
				return <Otros />
			case 'inventario':
				return <InventarioGlobal />
			case 'solicitudes':
				return <Solicitudes />
			case 'clientes':
				return <Usuarios />
			default:
				if (loading) {
					return <p style={{ padding: '20px', textAlign: 'center' }}>Cargando dashboard...</p>
				}
				if (error) {
					return <p style={{ padding: '20px', textAlign: 'center', color: 'red' }}>Error: {error}</p>
				}
				return (
					<section className="admin-metrics">
						<MetricCard
							icon={<UserIcon />}
							label="Usuarios totales"
							value={totalUsers}
							change="Incluye clientes, empleados y admins"
							trend="up"
							color="blue"
						/>
						<MetricCard
							icon={<InventoryIcon />}
							label="Productos totales"
							value={totalProducts}
							change="Ítems listados en el inventario"
							trend="up"
							color="green"
						/>
						<MetricCard
							icon={<ReportIcon />}
							label="Empleados activos"
							value={activeEmployees}
							change="Registros con estado ACTIVO"
							trend="up"
							color="purple"
						/>
						<MetricCard
							icon={<BellIcon />}
							label="Solicitudes pendientes"
							value={pendingRequests}
							change="Empleados INACTIVOS a revisar"
							trend="up"
							color="orange"
						/>
						<MetricCard
							icon={<DashboardIcon />}
							label="Productos con alerta"
							value={lowStockItems}
							change="Stock menor a 10 unidades"
							trend="up"
							color="red"
						/>
					</section>
				)
		}
	}

	return (
		<div className="admin-dashboard">
			<aside className="admin-sidebar">
				<div className="admin-sidebar__header">
					<div className="admin-sidebar__logo">
						<div className="admin-sidebar__avatar">AG</div>
						<div>
							<p className="admin-sidebar__name">Admin General</p>
							<p className="admin-sidebar__role">Administrador</p>
						</div>
					</div>
					<button className="admin-sidebar__toggle" aria-label="Toggle sidebar">
						<MenuIcon />
					</button>
				</div>

				<nav className="admin-nav">
					<div className="admin-nav__section">
						<p className="admin-nav__title">PRINCIPAL</p>
						<ul className="admin-nav__list">
							<NavItem icon={<DashboardIcon />} label="Dashboard" active={section === 'dashboard'} onClick={() => setSection('dashboard')} />
						<NavItem icon={<ReportIcon />} label="Solicitudes" badge={pendingRequests.toString()} active={section === 'solicitudes'} onClick={() => setSection('solicitudes')} />
						</ul>
					</div>

					<div className="admin-nav__section">
						<p className="admin-nav__title">GESTIÓN</p>
						<ul className="admin-nav__list">
<NavItem icon={<UserIcon />} label="Usuarios" badge={totalUsers.toString()} active={section === 'clientes'} onClick={() => setSection('clientes')} />
				<NavItem icon={<FertilizerBagIcon />} label="Productos" badge={totalProducts.toString()} active={section === 'productos'} onClick={() => setSection('productos')} />					<NavItem icon={<InventoryIcon />} label="Zonas y almacenes" active={section === 'otros'} onClick={() => setSection('otros')} />				<NavItem icon={<DashboardIcon />} label="Empleados" badge={activeEmployees.toString()} active={section === 'empleados'} onClick={() => setSection('empleados')} />
							<NavItem icon={<InventoryIcon />} label="Inventario global" badge={totalProducts.toString()} active={section === 'inventario'} onClick={() => setSection('inventario')} />
						</ul>
					</div>
				</nav>

				<div className="admin-sidebar__footer">
					<p>KENDALL</p>
					<p>CRM</p>
				</div>
			</aside>

			<main className="admin-main">
				{/* Header */}
				<header className="admin-header">
					<div className="admin-header__left">
						<h1>{sectionTitles[section].title}</h1>
						<p>{sectionTitles[section].subtitle}</p>
					</div>
					<div className="admin-header__center">
						<nav className="admin-breadcrumb">
							<a href="#">Admin</a>
							<a href="#">{sectionTitles[section].title}</a>
						</nav>
					</div>
					<div className="admin-header__right">
						<button className="admin-header__btn admin-header__btn--date">
							1 may — 21 may 2025
						</button>
						<button className="admin-header__btn admin-header__btn--export">
							📥 Exportar reporte
						</button>
						<button className="admin-header__notification" aria-label="Notifications">
							<BellIcon />
							<span className="admin-header__badge">1</span>
						</button>
						<button className="admin-header__profile">
							<div className="admin-header__avatar">AG</div>
							<ChevronDownIcon />
						</button>
					</div>
				</header>
				<div className="admin-content">{renderSectionContent()}</div>
			</main>
		</div>
	)
}
