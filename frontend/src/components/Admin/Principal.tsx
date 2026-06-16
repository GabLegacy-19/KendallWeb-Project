import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import './Principal.css'
import {
	clientBenefits,
	formatCurrency,
	getLowStockItems,
	getPendingRequests,
} from './adminData'
import Empleados from './Empleados'
import InventarioGlobal from './Inventario_Global'
import Solicitudes from './Solicitudes'
import Usuarios from './Usuarios'
import { UsuariosService, ProductosService } from '../../api'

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

function SettingsIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<circle cx="12" cy="12" r="3" />
			<path d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6m-1.78-7.22l-4.24 4.24m-4.24 4.24l-4.24 4.24" />
		</svg>
	)
}

function BellIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
			<path d="M13.73 21a2 2 0 0 1-3.46 0" />
		</svg>
	)
}

function UserIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
			<circle cx="12" cy="7" r="4" />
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

function MenuIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<line x1="3" y1="12" x2="21" y2="12" />
			<line x1="3" y1="6" x2="21" y2="6" />
			<line x1="3" y1="18" x2="21" y2="18" />
		</svg>
	)
}

interface MetricCardProps {
	icon: ReactNode
	label: string
	value: string | number
	change?: string
	trend?: 'up' | 'down'
	color: 'blue' | 'green' | 'purple' | 'orange' | 'red'
}

function MetricCard({ icon, label, value, change, trend, color }: MetricCardProps) {
	return (
		<div className={`admin-metric-card admin-metric-card--${color}`}>
			<div className="admin-metric-card__header">
				<div className="admin-metric-card__icon">{icon}</div>
			</div>
			<div className="admin-metric-card__content">
				<p className="admin-metric-card__label">{label}</p>
				<p className="admin-metric-card__value">{value}</p>
				{change && (
					<p className={`admin-metric-card__change admin-metric-card__change--${trend}`}>
						{change}
					</p>
				)}
			</div>
			<div className="admin-metric-card__chart">
				<svg viewBox="0 0 100 30" preserveAspectRatio="none">
					<polyline
						points="0,25 10,20 20,15 30,18 40,10 50,12 60,8 70,15 80,5 90,10 100,8"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.5"
					/>
				</svg>
			</div>
		</div>
	)
}

function SalesChart() {
	return (
		<div className="admin-chart">
			<div className="admin-chart__header">
				<h3>Evolución de ventas</h3>
				<div className="admin-chart__filters">
					<button className="admin-chart__filter-btn admin-chart__filter-btn--active">
						Último mes
					</button>
					<button className="admin-chart__filter-btn">Mes actual</button>
					<button className="admin-chart__filter-btn">Reportar</button>
				</div>
			</div>
			<div className="admin-chart__container">
				<svg viewBox="0 0 600 200" className="admin-chart__svg">
					{/* Y axis labels */}
					<text x="10" y="25" className="admin-chart__label">
						S/. 7 k+
					</text>
					<text x="10" y="75" className="admin-chart__label">
						S/. 5 k+
					</text>
					<text x="10" y="125" className="admin-chart__label">
						S/. 2 k+
					</text>
					<text x="10" y="175" className="admin-chart__label">
						S/. 0 k+
					</text>

					{/* Grid lines */}
					<line x1="40" y1="30" x2="580" y2="30" className="admin-chart__grid" />
					<line x1="40" y1="80" x2="580" y2="80" className="admin-chart__grid" />
					<line x1="40" y1="130" x2="580" y2="130" className="admin-chart__grid" />
					<line x1="40" y1="180" x2="580" y2="180" className="admin-chart__grid" />

					{/* Line chart */}
					<polyline
						points="40,100 80,85 120,75 160,88 200,60 240,70 280,55 320,72 360,50 400,65 440,48 480,58 520,45 560,55"
						fill="none"
						stroke="#9ca3af"
						strokeWidth="2"
					/>

					{/* Area under line */}
					<polygon
						points="40,100 80,85 120,75 160,88 200,60 240,70 280,55 320,72 360,50 400,65 440,48 480,58 520,45 560,55 560,180 40,180"
						fill="url(#gradient)"
						opacity="0.1"
					/>

					{/* Gradient definition */}
					<defs>
						<linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
							<stop offset="0%" style={{ stopColor: '#9ca3af', stopOpacity: 0.3 }} />
							<stop offset="100%" style={{ stopColor: '#9ca3af', stopOpacity: 0 }} />
						</linearGradient>
					</defs>

					{/* X axis labels */}
					<text x="40" y="200" className="admin-chart__label">
						1 day
					</text>
					<text x="120" y="200" className="admin-chart__label">
						4 day
					</text>
					<text x="200" y="200" className="admin-chart__label">
						7 day
					</text>
					<text x="280" y="200" className="admin-chart__label">
						11 day
					</text>
					<text x="360" y="200" className="admin-chart__label">
						14 day
					</text>
					<text x="440" y="200" className="admin-chart__label">
						17 day
					</text>
					<text x="520" y="200" className="admin-chart__label">
						21 day
					</text>
				</svg>
			</div>
			<div className="admin-chart__legend">
				<div className="admin-chart__legend-item">
					<span className="admin-chart__legend-dot" style={{ background: '#9ca3af' }} />
					<span>Ventas</span>
				</div>
				<div className="admin-chart__legend-item">
					<span className="admin-chart__legend-dot" style={{ background: '#dbeafe' }} />
					<span>Perdidas</span>
				</div>
			</div>
		</div>
	)
}

// Distribution Pie Chart Component
function DistributionChart() {
	return (
		<div className="admin-distribution">
			<div className="admin-distribution__header">
				<h3>Distribución por zona</h3>
			</div>
			<div className="admin-distribution__content">
				<svg viewBox="0 0 200 200" className="admin-distribution__pie">
					{/* Pie slices */}
					<circle cx="100" cy="100" r="80" fill="#3b82f6" opacity="0.8" />
					<path
						d="M 100 100 L 100 20 A 80 80 0 0 1 176 68 Z"
						fill="#60a5fa"
						opacity="0.9"
					/>
					<path d="M 100 100 L 176 68 A 80 80 0 0 1 124 172 Z" fill="#fbbf24" opacity="0.8" />
					<path d="M 100 100 L 124 172 A 80 80 0 0 1 100 20 Z" fill="#10b981" opacity="0.8" />
				</svg>
				<div className="admin-distribution__stats">
					<p className="admin-distribution__title">S/. 64,3k</p>
					<div className="admin-distribution__legend">
						<div className="admin-distribution__legend-item">
							<span className="admin-distribution__color" style={{ background: '#3b82f6' }} />
							<span>Ancash</span>
							<span className="admin-distribution__percent">45%</span>
							<span className="admin-distribution__amount">S/ 37,944</span>
						</div>
						<div className="admin-distribution__legend-item">
							<span className="admin-distribution__color" style={{ background: '#60a5fa' }} />
							<span>La Libertad</span>
							<span className="admin-distribution__percent">35%</span>
							<span className="admin-distribution__amount">S/ 29,592</span>
						</div>
						<div className="admin-distribution__legend-item">
							<span className="admin-distribution__color" style={{ background: '#fbbf24' }} />
							<span>Norte Chica</span>
							<span className="admin-distribution__percent">20%</span>
							<span className="admin-distribution__amount">S/ 16,064</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}

// Sidebar Component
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
	const [section, setSection] = useState<'dashboard' | 'empleados' | 'inventario' | 'solicitudes' | 'clientes'>('dashboard')
	const [empleados, setEmpleados] = useState<any[]>([])
	const [productos, setProductos] = useState<any[]>([])
	const [usuarios, setUsuarios] = useState<any[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		async function loadData() {
			try {
				setLoading(true)
				const [empleadosData, usuariosData, productosData] = await Promise.all([
					UsuariosService.getUsuariosPorRol('EMPLEADO'),
					UsuariosService.getUsuariosPorRol('CLIENTE'),
					ProductosService.getProductos(),
				])

				setEmpleados(empleadosData || [])
				setUsuarios(usuariosData || [])
				setProductos(productosData || [])
				setError(null)
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Error cargando datos')
				console.error('Error loading admin data:', err)
			} finally {
				setLoading(false)
			}
		}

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
			title: 'Usuarios y admins',
			subtitle: 'Clientes con beneficios y administradores que operan el sistema.',
		},
	} as const

	const activeEmployees = empleados.filter((employee) => employee.estado === 'ACTIVO').length
	const lowStockItems = productos.filter((p) => p.stock < 10).length
	const monthlySales = clientBenefits.reduce((sum, client) => sum + client.annualSpend, 0) / 12
	const averageTicket = clientBenefits.reduce((sum, client) => sum + client.annualSpend, 0) / clientBenefits.reduce((sum, client) => sum + client.purchases, 0)
	const discountedClients = clientBenefits.filter((client) => client.discount >= 8).length
	const pendingRequests = 0 // Por ahora 0, puede ajustarse si hay una API para solicitudes

	const renderSectionContent = () => {
		switch (section) {
			case 'empleados':
				return <Empleados />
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
					<>
						<section className="admin-metrics">
							<MetricCard
								icon={<DashboardIcon />}
								label="Ventas estimadas del mes"
								value={formatCurrency(monthlySales)}
								change="Base simulada desde clientes activos"
								trend="up"
								color="blue"
							/>
							<MetricCard
								icon={<InventoryIcon />}
								label="Empleados activos"
								value={activeEmployees}
								change="Registros internos en operación"
								trend="up"
								color="green"
							/>
							<MetricCard
								icon={<UserIcon />}
								label="Productos con alerta"
								value={lowStockItems}
								change="Inventario bajo mínimo o en riesgo"
								trend="up"
								color="purple"
							/>
							<MetricCard
								icon={<ReportIcon />}
								label="Solicitudes pendientes"
								value={pendingRequests}
								change="Esperan aprobación del admin"
								trend="up"
								color="orange"
							/>
							<MetricCard
								icon={<BellIcon />}
								label="Clientes con descuento"
								value={discountedClients}
								change={`Ticket promedio ${formatCurrency(averageTicket)}`}
								trend="down"
								color="red"
							/>
						</section>
						<section className="admin-charts">
							<SalesChart />
							<DistributionChart />
						</section>
					</>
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
							<NavItem icon={<ReportIcon />} label="Reportes y análisis" active={section === 'solicitudes'} onClick={() => setSection('solicitudes')} />
						</ul>
					</div>

					<div className="admin-nav__section">
						<p className="admin-nav__title">GESTIÓN</p>
						<ul className="admin-nav__list">
							<NavItem icon={<UserIcon />} label="Usuarios y admins" badge="48" active={section === 'clientes'} onClick={() => setSection('clientes')} />
							<NavItem icon={<DashboardIcon />} label="Empleados" badge="24" active={section === 'empleados'} onClick={() => setSection('empleados')} />
							<NavItem icon={<InventoryIcon />} label="Inventario global" active={section === 'inventario'} onClick={() => setSection('inventario')} />
							<NavItem icon={<DashboardIcon />} label="Solicitudes" badge="3" active={section === 'solicitudes'} onClick={() => setSection('solicitudes')} />
						</ul>
					</div>

					<div className="admin-nav__section">
						<p className="admin-nav__title">OTROS</p>
						<ul className="admin-nav__list">
							<NavItem icon={<SettingsIcon />} label="Usuarios y admins" active={section === 'clientes'} onClick={() => setSection('clientes')} />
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
