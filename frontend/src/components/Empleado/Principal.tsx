import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { AuthService, PedidosService, ProductosService } from '../../api'
import type { ChatMessage, Pedido, Producto, Usuario } from '../../api/types'
import {
	addVendorChatMessage,
	getVendorChatThread,
	listVendorChatThreads,
	subscribeVendorChatThreads,
	type VendorChatThread,
} from '../../api/localChat'
import './Principal.css'

type EmployeePrincipalProps = {
	onLogout?: () => void
}

type DashboardSection = 'resumen' | 'productos' | 'pedidos' | 'cancelaciones' | 'chats' | 'reposicion'

type MetricTone = 'green' | 'amber' | 'red'

const statusLabel: Record<string, string> = {
	PENDIENTE: 'Pendiente',
	EN_PROCESO: 'En proceso',
	DESPACHADO: 'Despachado',
	EN_RUTA: 'En ruta',
	ENTREGADO: 'Entregado',
	SOLICITUD_CANCELACION: 'Solicitud de cancelacion',
	CANCELADO: 'Cancelado',
}

const nextStatus: Record<string, { estado: string; label: string; descripcion: string }> = {
	PENDIENTE: {
		estado: 'EN_PROCESO',
		label: 'Tomar pedido',
		descripcion: 'El empleado comenzo a preparar el pedido.',
	},
	EN_PROCESO: {
		estado: 'DESPACHADO',
		label: 'Despachar',
		descripcion: 'El pedido fue despachado desde almacen.',
	},
	DESPACHADO: {
		estado: 'EN_RUTA',
		label: 'Enviar a ruta',
		descripcion: 'El pedido salio a ruta de entrega.',
	},
	EN_RUTA: {
		estado: 'ENTREGADO',
		label: 'Marcar entregado',
		descripcion: 'El pedido fue entregado al cliente.',
	},
}

function SidebarIcon({ children }: { children: ReactNode }) {
	return <span className="emp-side-icon">{children}</span>
}

function MetricIcon({ tone }: { tone: MetricTone }) {
	if (tone === 'amber') {
		return (
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M12 7v5l3 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
				<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
			</svg>
		)
	}

	if (tone === 'red') {
		return (
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M12 8v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
				<path d="M12 16h.01" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
				<path d="M10.3 4.8 2.8 18a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.8a2 2 0 0 0-3.4 0Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
			</svg>
		)
	}

	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M3 7h18l-2 10H5L3 7Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
			<path d="M7 7a5 5 0 0 1 10 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<circle cx="9" cy="19" r="1" fill="none" stroke="currentColor" strokeWidth="1.8" />
			<circle cx="17" cy="19" r="1" fill="none" stroke="currentColor" strokeWidth="1.8" />
		</svg>
	)
}

function Card({ label, value, hint, tone }: { label: string; value: string; hint: string; tone: MetricTone }) {
	return (
		<article className={`emp-metric emp-metric--${tone}`}>
			<div className="emp-metric__top">
				<div className="emp-metric__icon" aria-hidden="true">
					<MetricIcon tone={tone} />
				</div>
				<span className="emp-metric__eyebrow">Resumen rapido</span>
			</div>
			<p>{label}</p>
			<strong>{value}</strong>
			<span>{hint}</span>
		</article>
	)
}

function formatCurrency(value?: number) {
	return new Intl.NumberFormat('es-PE', {
		style: 'currency',
		currency: 'PEN',
		maximumFractionDigits: 2,
	}).format(value || 0)
}

function formatDate(value?: string) {
	if (!value) {
		return 'Sin fecha'
	}

	return new Intl.DateTimeFormat('es-PE', {
		dateStyle: 'medium',
		timeStyle: 'short',
	}).format(new Date(value))
}

function initials(value: string) {
	const fallback = value.trim() || 'Empleado'
	return fallback
		.split(' ')
		.slice(0, 2)
		.map((part) => part[0])
		.join('')
		.toUpperCase()
}

function orderItemCount(order: Pedido) {
	return order.items?.reduce((total, item) => total + item.cantidad, 0) || 0
}

function productName(item: { producto?: Producto | string; productoId: number }) {
	if (typeof item.producto === 'string') {
		return item.producto
	}

	return item.producto?.nombre || `Producto #${item.productoId}`
}

function productInitials(value: string) {
	return value
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part[0])
		.join('')
		.toUpperCase()
}

function stockPercent(stock: number, maxStock: number) {
	const ratio = maxStock > 0 ? Math.round((stock / maxStock) * 100) : 0
	return Math.max(8, Math.min(100, ratio))
}

function mergeOrders(primary: Pedido[], secondary: Pedido[]) {
	const byId = new Map<number, Pedido>()
	secondary.forEach((pedido) => byId.set(pedido.id, pedido))
	primary.forEach((pedido) => byId.set(pedido.id, pedido))
	return Array.from(byId.values()).sort((a, b) => {
		const dateA = new Date(a.creadoEn || a.fechaCreacion || 0).getTime()
		const dateB = new Date(b.creadoEn || b.fechaCreacion || 0).getTime()
		return dateB - dateA
	})
}

function isValidSale(order: Pedido) {
	return !['CANCELADO', 'SOLICITUD_CANCELACION'].includes(order.estado)
}

export default function EmployeePrincipal({ onLogout }: EmployeePrincipalProps) {
	const [section, setSection] = useState<DashboardSection>('resumen')
	const [employee, setEmployee] = useState<Usuario | null>(() => AuthService.getUsuario())
	const [assignedOrders, setAssignedOrders] = useState<Pedido[]>([])
	const [dayOrders, setDayOrders] = useState<Pedido[]>([])
	const [products, setProducts] = useState<Producto[]>([])
	const [query, setQuery] = useState('')
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	const [actionMessage, setActionMessage] = useState<string | null>(null)
	const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null)
	const [chatThreads, setChatThreads] = useState<VendorChatThread[]>(() => listVendorChatThreads())
	const [selectedClientId, setSelectedClientId] = useState<number | null>(null)
	const [chatDraft, setChatDraft] = useState('')

	useEffect(() => {
		let isMounted = true
		let refreshTimer: number | undefined

		async function loadDashboard(showLoading = true) {
			try {
				if (showLoading) {
					setLoading(true)
				}
				const [employeeOrders, todayOrders, catalog] = await Promise.all([
					PedidosService.getPedidosEmpleado(),
					PedidosService.getPedidosDia(),
					ProductosService.getProductos(),
				])

				if (!isMounted) {
					return
				}

				setEmployee(AuthService.getUsuario())
				setAssignedOrders(employeeOrders)
				setDayOrders(todayOrders)
				setProducts(catalog)
				setError(null)
			} catch (err) {
				if (!isMounted) {
					return
				}

				setError(err instanceof Error ? err.message : 'No se pudo cargar el panel de empleado.')
			} finally {
				if (isMounted && showLoading) {
					setLoading(false)
				}
			}
		}

		loadDashboard()
		refreshTimer = window.setInterval(() => {
			loadDashboard(false)
		}, 5000)

		return () => {
			isMounted = false
			if (refreshTimer) {
				window.clearInterval(refreshTimer)
			}
		}
	}, [])

	const allOrders = useMemo(() => mergeOrders(assignedOrders, dayOrders), [assignedOrders, dayOrders])
	const activeOrders = allOrders.filter((order) => !['ENTREGADO', 'CANCELADO'].includes(order.estado))
	const cancellationOrders = allOrders.filter((order) => ['SOLICITUD_CANCELACION', 'CANCELADO'].includes(order.estado))
	const lowStockProducts = products.filter((product) => product.bajoStock || product.stock <= 10)
	const maxStock = Math.max(...products.map((product) => product.stock || 0), 1)
	const validTodayOrders = dayOrders.filter(isValidSale)
	const todaySales = dayOrders
		.filter(isValidSale)
		.reduce((total, order) => total + (order.total || 0), 0)

	useEffect(() => {
		if (allOrders.length === 0) {
			setChatThreads(listVendorChatThreads())
			return
		}

		allOrders.forEach((order) => {
			getVendorChatThread(order.clienteId, order.cliente || `Cliente #${order.clienteId}`, order.codigo)
		})

		const threads = listVendorChatThreads()
		setChatThreads(threads)
		setSelectedClientId((current) => current || threads[0]?.clienteId || null)
	}, [allOrders])

	useEffect(() => {
		function syncChatThreads() {
			const threads = listVendorChatThreads()
			setChatThreads(threads)
			setSelectedClientId((current) => current || threads[0]?.clienteId || null)
		}

		syncChatThreads()
		return subscribeVendorChatThreads(syncChatThreads)
	}, [])

	const filteredOrders = useMemo(() => {
		if (section !== 'resumen') {
			return allOrders
		}

		const normalizedQuery = query.trim().toLowerCase()
		if (!normalizedQuery) {
			return allOrders
		}

		return allOrders.filter((order) => {
			const text = [
				order.codigo,
				order.cliente,
				order.zona,
				order.direccionEntrega,
				order.estado,
				...(order.items || []).map(productName),
			].join(' ').toLowerCase()

			return text.includes(normalizedQuery)
		})
	}, [allOrders, query])

	const metrics = [
		{
			label: 'Pedidos asignados',
			value: String(assignedOrders.length),
			hint: `${activeOrders.length} activos por atender`,
			tone: 'green' as const,
		},
		{
			label: 'Ventas del dia',
			value: formatCurrency(todaySales),
			hint: `${validTodayOrders.length} pedidos validos hoy`,
			tone: 'green' as const,
		},
		{
			label: 'Pendientes de alistar',
			value: String(allOrders.filter((order) => ['PENDIENTE', 'EN_PROCESO'].includes(order.estado)).length),
			hint: 'Prioriza los pedidos mas recientes',
			tone: 'amber' as const,
		},
		{
			label: 'Cancelaciones',
			value: String(cancellationOrders.length),
			hint: 'Requieren revision del equipo',
			tone: cancellationOrders.length > 0 ? 'red' as const : 'green' as const,
		},
	]

	const employeeName = employee ? `${employee.nombres} ${employee.apellidos}`.trim() : 'Empleado Kendall'
	const employeeZone = employee?.zona || 'Zona no asignada'
	const selectedThread = chatThreads.find((thread) => thread.clienteId === selectedClientId) || chatThreads[0]

	async function handleStatusChange(order: Pedido) {
		const next = nextStatus[order.estado]
		if (!next) {
			return
		}

		try {
			setUpdatingOrderId(order.id)
			setActionMessage(null)
			const updated = await PedidosService.actualizarEstado(order.id, next.estado, next.descripcion)
			setAssignedOrders((current) => current.map((item) => (item.id === updated.id ? updated : item)))
			setDayOrders((current) => current.map((item) => (item.id === updated.id ? updated : item)))
			setActionMessage(`Pedido ${updated.codigo || `#${updated.id}`} actualizado a ${statusLabel[updated.estado] || updated.estado}.`)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'No se pudo actualizar el estado del pedido.')
		} finally {
			setUpdatingOrderId(null)
		}
	}

	async function handleCancelOrder(order: Pedido) {
		try {
			setUpdatingOrderId(order.id)
			setActionMessage(null)
			const updated = await PedidosService.actualizarEstado(
				order.id,
				'CANCELADO',
				'El empleado aprobo la cancelacion solicitada por el cliente.',
			)
			setAssignedOrders((current) => current.map((item) => (item.id === updated.id ? updated : item)))
			setDayOrders((current) => current.map((item) => (item.id === updated.id ? updated : item)))
			setActionMessage(`Pedido ${updated.codigo || `#${updated.id}`} cancelado.`)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'No se pudo cancelar el pedido.')
		} finally {
			setUpdatingOrderId(null)
		}
	}

	function handleSendChatMessage(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()

		if (!selectedThread || !chatDraft.trim()) {
			return
		}

		const message: ChatMessage = {
			id: `vendor-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
			role: 'vendor',
			text: chatDraft.trim(),
			timestamp: 'Ahora',
		}
		const updatedThread = addVendorChatMessage(
			selectedThread.clienteId,
			selectedThread.cliente,
			selectedThread.pedidoCodigo,
			message,
		)

		setChatThreads((current) => {
			const withoutUpdated = current.filter((thread) => thread.clienteId !== updatedThread.clienteId)
			return [updatedThread, ...withoutUpdated]
		})
		setSelectedClientId(updatedThread.clienteId)
		setChatDraft('')
	}

	function renderOrdersTable(orders: Pedido[], emptyMessage: string) {
		if (loading) {
			return <p className="emp-empty">Cargando informacion...</p>
		}

		if (orders.length === 0) {
			return <p className="emp-empty">{emptyMessage}</p>
		}

		return (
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
					{orders.map((order) => {
						const next = nextStatus[order.estado]
						return (
							<tr key={order.id}>
								<td>
									<strong>{order.codigo || `#${order.id}`}</strong>
									<span className="emp-muted">{formatDate(order.creadoEn || order.fechaCreacion)}</span>
								</td>
								<td>
									<strong>{order.cliente || `Cliente #${order.clienteId}`}</strong>
									<span className="emp-muted">{order.zona || 'Sin zona'}</span>
								</td>
								<td>
									{orderItemCount(order)} item(s)
									<span className="emp-muted">{order.items?.map(productName).slice(0, 2).join(', ') || 'Sin detalle'}</span>
								</td>
								<td>{formatCurrency(order.total)}</td>
								<td>
									<span className={`emp-status emp-status--${order.estado.toLowerCase().replaceAll('_', '-')}`}>
										{statusLabel[order.estado] || order.estado}
									</span>
								</td>
								<td>
									{next ? (
										<button
											type="button"
											className="emp-action-button"
											disabled={updatingOrderId === order.id}
											onClick={() => handleStatusChange(order)}
										>
											{updatingOrderId === order.id ? 'Actualizando...' : next.label}
										</button>
									) : (
										<span className="emp-muted">Sin accion</span>
									)}
								</td>
							</tr>
						)
					})}
				</tbody>
			</table>
		)
	}

	return (
		<div className="emp-shell">
			<aside className="emp-sidebar">
				<div>
					<div className="emp-profile">
						<div className="emp-avatar">{initials(employeeName)}</div>
						<div>
							<h1>{employeeName}</h1>
							<p>Empleado de ventas</p>
							<span>{employeeZone}</span>
						</div>
					</div>

					<nav className="emp-nav">
						<button type="button" className={section === 'resumen' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('resumen')}><SidebarIcon>R</SidebarIcon>Resumen del dia</button>
						<button type="button" className={section === 'productos' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('productos')}><SidebarIcon>P</SidebarIcon>Productos</button>
						<button type="button" className={section === 'pedidos' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('pedidos')}><SidebarIcon>O</SidebarIcon>Pedidos del dia <span className="emp-badge">{activeOrders.length} activos</span></button>
						<button type="button" className={section === 'cancelaciones' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('cancelaciones')}><SidebarIcon>C</SidebarIcon>Cancelaciones <span className="emp-badge emp-badge--warn">{cancellationOrders.length}</span></button>
						<button type="button" className={section === 'chats' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('chats')}><SidebarIcon>M</SidebarIcon>Chat clientes <span className="emp-badge emp-badge--alert">{chatThreads.length}</span></button>
						<button type="button" className={section === 'reposicion' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('reposicion')}><SidebarIcon>S</SidebarIcon>Reposicion</button>
					</nav>
				</div>

				<div className="emp-sidebar-footer">
					<button type="button" className="emp-logout" onClick={onLogout}>Cerrar sesion</button>
					<div className="emp-brand">KENDALL</div>
				</div>
			</aside>

			<main className="emp-main">
				<header className="emp-topbar">
					<div>
						<h2>{section === 'resumen' ? 'Resumen del dia' : statusLabel[section] || section.charAt(0).toUpperCase() + section.slice(1)}</h2>
						<p>{new Intl.DateTimeFormat('es-PE', { dateStyle: 'full' }).format(new Date())} - Zona: {employeeZone}</p>
					</div>
					<div className="emp-topbar__actions">
						{section === 'resumen' && (
							<label className="emp-search">
								<span>Buscar</span>
								<input placeholder="Pedido, cliente, producto..." value={query} onChange={(event) => setQuery(event.target.value)} />
							</label>
						)}
						<button type="button" className="emp-location">{employeeZone}</button>
						<div className="emp-avatar emp-avatar--small">{initials(employeeName)}</div>
					</div>
				</header>

				{error && <p className="emp-error">{error}</p>}
				{actionMessage && <p className="emp-success">{actionMessage}</p>}

				{section === 'resumen' && (
					<>
						<div className="emp-summary-banner">
							<div>
								<strong>Vista general del turno</strong>
								<p>Los indicadores de abajo concentran la actividad mas importante del dia.</p>
							</div>
							<span>{employeeZone}</span>
						</div>
						<section className="emp-metrics">
							{metrics.map((metric) => <Card key={metric.label} {...metric} />)}
						</section>

						<section className="emp-panels">
							<div className="emp-panel emp-panel--wide">
								<div className="emp-panel__header">
									<h3>Ultimos pedidos</h3>
									<button type="button" onClick={() => setSection('pedidos')}>Ver todos</button>
								</div>
								{renderOrdersTable(filteredOrders.slice(0, 6), 'No hay pedidos asignados por ahora.')}
							</div>

							<div className="emp-panel">
								<div className="emp-panel__header">
									<h3>Atencion rapida</h3>
									<span className="emp-counter">{activeOrders.length}</span>
								</div>
								<div className="emp-message-list">
									{activeOrders.slice(0, 4).map((order) => (
										<article key={order.id} className="emp-message">
											<div className="emp-message__avatar">{initials(order.cliente || 'Cliente')}</div>
											<div>
												<h4>{order.cliente || `Cliente #${order.clienteId}`}</h4>
												<p>{order.codigo || `Pedido #${order.id}`} - {statusLabel[order.estado] || order.estado}</p>
											</div>
											<span>{formatCurrency(order.total)}</span>
										</article>
									))}
									{activeOrders.length === 0 && <p className="emp-empty">Sin pedidos activos.</p>}
								</div>
							</div>
						</section>
					</>
				)}

				{section === 'productos' && (
					<section className="emp-panel emp-panel--products">
						<div className="emp-panel__header">
							<h3>Catalogo interno</h3>
							<span className="emp-muted">{products.length} productos</span>
						</div>
						{loading ? (
							<p className="emp-empty">Cargando productos...</p>
						) : (
							<div className="emp-product-grid">
								{products.map((product) => (
									<article
										key={product.id}
										className={product.bajoStock || product.stock <= 10 ? 'emp-product-card emp-product-card--warn' : 'emp-product-card emp-product-card--available'}
									>
										<div className="emp-product-card__top">
											<span className="emp-product-card__avatar">{productInitials(product.nombre)}</span>
											<span className={product.bajoStock || product.stock <= 10 ? 'emp-product-pill emp-product-pill--warn' : 'emp-product-pill emp-product-pill--ok'}>
												{product.bajoStock || product.stock <= 10 ? 'Bajo stock' : 'Disponible'}
											</span>
										</div>
										<h4>{product.nombre}</h4>
										<p>{product.marca || 'Sin marca'}</p>
										<strong className="emp-product-card__price">{formatCurrency(product.precio)}</strong>
										<div className="emp-product-card__stock-row">
											<span>{product.stock} en stock</span>
											<span>{stockPercent(product.stock || 0, maxStock)}%</span>
										</div>
										<div className="emp-product-card__progress" aria-hidden="true">
											<span style={{ width: `${stockPercent(product.stock || 0, maxStock)}%` }} />
										</div>
									</article>
								))}
							</div>
						)}
					</section>
				)}

				{section === 'pedidos' && (
					<section className="emp-panel">
						<div className="emp-panel__header">
							<h3>Pedidos del dia</h3>
							<span className="emp-muted">{dayOrders.length} resultados</span>
						</div>
						{renderOrdersTable(
							query.trim()
								? filteredOrders.filter((order) => dayOrders.some((todayOrder) => todayOrder.id === order.id))
								: dayOrders,
							'No hay pedidos para mostrar.',
						)}
					</section>
				)}

				{section === 'cancelaciones' && (
					<section className="emp-panel">
						<div className="emp-panel__header">
							<h3>Cancelaciones</h3>
							<span className="emp-muted">{cancellationOrders.length} solicitudes</span>
						</div>
						{cancellationOrders.length === 0 ? (
							<p className="emp-empty">No hay pedidos en cancelacion.</p>
						) : (
							<div className="emp-cancel-list">
								{cancellationOrders.map((order) => (
									<article key={order.id} className="emp-cancel-card">
										<div>
											<strong>{order.codigo || `#${order.id}`}</strong>
											<p>{order.cliente || `Cliente #${order.clienteId}`} - {formatCurrency(order.total)}</p>
											<span>{statusLabel[order.estado] || order.estado}</span>
										</div>
										{order.estado === 'SOLICITUD_CANCELACION' && (
											<button type="button" className="emp-action-button emp-action-button--danger" onClick={() => handleCancelOrder(order)}>
												Aprobar cancelacion
											</button>
										)}
									</article>
								))}
							</div>
						)}
					</section>
				)}

				{section === 'chats' && (
					<section className="emp-panel">
						<div className="emp-panel__header">
							<h3>Chat con clientes</h3>
							<span className="emp-muted">{chatThreads.length} conversaciones</span>
						</div>
						{chatThreads.length === 0 ? (
							<p className="emp-empty">Aun no hay clientes vinculados a pedidos o mensajes.</p>
						) : (
							<div className="emp-chat-layout">
								<aside className="emp-chat-list">
									{chatThreads.map((thread) => (
										<button
											key={thread.clienteId}
											type="button"
											className={thread.clienteId === selectedThread?.clienteId ? 'emp-chat-contact emp-chat-contact--active' : 'emp-chat-contact'}
											onClick={() => setSelectedClientId(thread.clienteId)}
										>
											<span className="emp-message__avatar">{initials(thread.cliente)}</span>
											<span>
												<strong>{thread.cliente}</strong>
												<small>{thread.pedidoCodigo || `Cliente #${thread.clienteId}`}</small>
											</span>
										</button>
									))}
								</aside>

								<div className="emp-chat-window">
									<div className="emp-chat-window__header">
										<div>
											<strong>{selectedThread?.cliente}</strong>
											<span>{selectedThread?.pedidoCodigo || 'Conversacion general'}</span>
										</div>
									</div>

									<div className="emp-chat-messages">
										{selectedThread?.messages.length ? (
											selectedThread.messages.map((message) => (
												<div
													key={message.id}
													className={message.role === 'vendor' ? 'emp-chat-bubble emp-chat-bubble--employee' : 'emp-chat-bubble emp-chat-bubble--client'}
												>
													<p>{message.text}</p>
													<span>{message.timestamp}</span>
												</div>
											))
										) : (
											<p className="emp-empty">Este cliente aun no envio mensajes. Puedes iniciar la conversacion.</p>
										)}
									</div>

									<form className="emp-chat-form" onSubmit={handleSendChatMessage}>
										<input
											value={chatDraft}
											onChange={(event) => setChatDraft(event.target.value)}
											placeholder="Escribe una respuesta para el cliente..."
										/>
										<button type="submit">Enviar</button>
									</form>
								</div>
							</div>
						)}
					</section>
				)}

				{section === 'reposicion' && (
					<section className="emp-panel emp-panel--reposicion">
						<div className="emp-panel__header">
							<h3>Productos para reposicion</h3>
							<span className="emp-muted">{lowStockProducts.length} alertas</span>
						</div>
						<div className="emp-repo-grid">
							{lowStockProducts.map((product) => (
								<article key={product.id} className="emp-repo-card">
									<div className="emp-repo-card__accent" aria-hidden="true" />
									<div className="emp-repo-card__top">
										<span className={product.stock <= 0 ? 'emp-product-pill emp-product-pill--warn' : 'emp-product-pill emp-product-pill--ok'}>
											{product.stock <= 0 ? 'Sin stock' : 'Bajo stock'}
										</span>
										<span className="emp-repo-card__code">{productInitials(product.nombre)}</span>
									</div>
									<h4>{product.nombre}</h4>
									<p>Stock actual: {product.stock}</p>
									<div className="emp-repo-card__stock-row">
										<span>Necesita reposición prioritaria</span>
										<span>{stockPercent(product.stock || 0, maxStock)}%</span>
									</div>
									<div className="emp-repo-card__progress" aria-hidden="true">
										<span style={{ width: `${stockPercent(product.stock || 0, maxStock)}%` }} />
									</div>
									<a href="#" onClick={(event) => event.preventDefault()}>
										Coordinar reposicion con admin →
									</a>
								</article>
							))}
							{lowStockProducts.length === 0 && <p className="emp-empty">No hay productos con alerta de stock.</p>}
						</div>
					</section>
				)}
			</main>
		</div>
	)
}
