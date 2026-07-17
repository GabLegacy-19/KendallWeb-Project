import { useEffect, useMemo, useState } from 'react'
import { AuthService, PedidosService, ProductosService, ChatService } from '../../api'
import type { ChatMessage, Pedido, Producto, Usuario } from '../../api/types'
import type { VendorChatThread } from '../../api/localChat'
import CancelacionesSection from './Cancelacion'
import ChatClienteSection from './ChatCliente'
import PedidosDiaSection from './Pedidos_dia'
import ProductosSection from './Productos'
import ReposicionSection from './Reposicion'
import { formatCurrency, initials, isValidSale, mergeOrders, nextStatus, productName, statusLabel } from '../../api'
import './Principal.css'

type EmployeePrincipalProps = {
	onLogout?: () => void
}

type DashboardSection = 'resumen' | 'productos' | 'pedidos' | 'cancelaciones' | 'chats' | 'reposicion'

type MetricTone = 'green' | 'amber' | 'red'

function SidebarIcon({ icon }: { icon: string }) {
	return <i className={`bi ${icon} emp-side-icon`} aria-hidden="true" />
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

export default function EmployeePrincipal({ onLogout }: EmployeePrincipalProps) {
	const closedChatStatuses = new Set(['ENTREGADO', 'CANCELADO'])
	const [section, setSection] = useState<DashboardSection>('resumen')
	const [employee, setEmployee] = useState<Usuario | null>(() => AuthService.getUsuario())
	const [assignedOrders, setAssignedOrders] = useState<Pedido[]>([])
	const [dayOrders, setDayOrders] = useState<Pedido[]>([])
	const [products, setProducts] = useState<Producto[]>([])
	const [query, setQuery] = useState('')
	const [trackingQuery, setTrackingQuery] = useState('')
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	const [actionMessage, setActionMessage] = useState<string | null>(null)
	const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null)
	const [chatThreads, setChatThreads] = useState<VendorChatThread[]>([])
	const [selectedPedidoId, setSelectedPedidoId] = useState<number | null>(null)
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
	const attendedOrders = allOrders.filter((order) => ['ENTREGADO', 'CANCELADO'].includes(order.estado))
	const cancellationOrders = allOrders.filter((order) => ['SOLICITUD_CANCELACION', 'CANCELADO'].includes(order.estado))
	const lowStockProducts = products.filter((product) => product.bajoStock || product.stock <= 10)
	const maxStock = Math.max(...products.map((product) => product.stock || 0), 1)
	const validTodayOrders = dayOrders.filter(isValidSale)
	const todaySales = dayOrders
		.filter(isValidSale)
		.reduce((total, order) => total + (order.total || 0), 0)

	useEffect(() => {
		async function syncChatThreads() {
			try {
				const threads = await ChatService.listarThreads()
				const mappedThreads: VendorChatThread[] = threads.map((thread) => ({
					clienteId: thread.clienteId,
					cliente: thread.clienteNombre,
					pedidoCodigo: thread.pedidoCodigo,
					pedidoId: thread.pedidoId,
					pedidoEstado: thread.pedidoEstado,
					assignedEmployee: {
						id: thread.empleadoId ? String(thread.empleadoId) : 'regional-default',
						name: thread.empleadoNombre || 'Empleado regional',
						email: 'empleado@kendall.com',
						role: 'Empleado regional',
					},
					updatedAt: thread.actualizadoEn,
					messages: [],
				}))

				setChatThreads((current) => mappedThreads.map((thread) => ({
					...thread,
					messages: current.find((item) => item.pedidoId === thread.pedidoId)?.messages || [],
				})))
				setSelectedPedidoId((current) => current || mappedThreads[0]?.pedidoId || null)
			} catch (err) {
				console.error('Error loading employee chat threads', err)
				setError(err instanceof Error ? err.message : 'No se pudieron cargar los chats')
			}
		}

		void syncChatThreads()
	}, [allOrders])

	useEffect(() => {
		async function loadSelectedThreadMessages() {
			if (!selectedPedidoId) {
				return
			}

			try {
				const messages = await ChatService.listarMensajes(selectedPedidoId)
				const mappedMessages: ChatMessage[] = messages.map((message) => ({
					id: `chat-${message.id}`,
					role: message.emisorRole === 'EMPLEADO' ? 'vendor' : 'user',
					text: message.texto,
					timestamp: new Date(message.creadoEn).toLocaleString('es-PE', {
						dateStyle: 'short',
						timeStyle: 'short',
					}),
				}))
				setChatThreads((current) => current.map((item) =>
					item.pedidoId === selectedPedidoId ? { ...item, messages: mappedMessages } : item,
				))
			} catch (err) {
				console.error('Error loading chat messages for selected thread', err)
				setError(err instanceof Error ? err.message : 'No se pudieron cargar los mensajes del chat')
			}
		}

		void loadSelectedThreadMessages()
	}, [selectedPedidoId])

	const filteredPendingOrders = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase()
		if (!normalizedQuery) {
			return activeOrders
		}

		return activeOrders.filter((order) => {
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
	}, [activeOrders, query])

	const filteredPendingByTracking = useMemo(() => {
		const normalizedTracking = trackingQuery.trim().toLowerCase()
		if (!normalizedTracking) {
			return activeOrders
		}

		return activeOrders.filter((order) => {
			const tracking = String(order.codigo || `#${order.id}`).toLowerCase()
			const fallbackId = String(order.id)
			return tracking.includes(normalizedTracking) || fallbackId.includes(normalizedTracking)
		})
	}, [activeOrders, trackingQuery])

	const filteredAttendedByTracking = useMemo(() => {
		const normalizedTracking = trackingQuery.trim().toLowerCase()
		if (!normalizedTracking) {
			return attendedOrders
		}

		return attendedOrders.filter((order) => {
			const tracking = String(order.codigo || `#${order.id}`).toLowerCase()
			const fallbackId = String(order.id)
			return tracking.includes(normalizedTracking) || fallbackId.includes(normalizedTracking)
		})
	}, [attendedOrders, trackingQuery])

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
			value: String(activeOrders.filter((order) => ['PENDIENTE', 'EN_PROCESO'].includes(order.estado)).length),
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
	const selectedThread = chatThreads.find((thread) => thread.pedidoId === selectedPedidoId) || chatThreads[0]

	async function handleStatusChange(order: Pedido) {
		const next = nextStatus[order.estado]
		if (!next) {
			return
		}

		const shouldContinue = window.confirm(
			`Vas a cambiar el estado del pedido ${order.codigo || `#${order.id}`} de ${statusLabel[order.estado] || order.estado} a ${next.label}. ¿Deseas continuar?`,
		)
		if (!shouldContinue) {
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

	async function handleSendChatMessage(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()

		if (!selectedThread || !chatDraft.trim()) {
			return
		}

		if (closedChatStatuses.has(String(selectedThread.pedidoEstado || '').toUpperCase())) {
			setError('El chat de este pedido esta cerrado porque ya fue entregado o cancelado.')
			return
		}

		try {
			const response = await ChatService.enviarMensaje({
				pedidoId: selectedThread.pedidoId ?? 0,
				texto: chatDraft.trim(),
			})
			const message: ChatMessage = ChatService.toChatMessage(response, 'vendor')
			const updatedThread: VendorChatThread = {
				...selectedThread,
				messages: [...selectedThread.messages, message],
				updatedAt: response.creadoEn,
			}

			setChatThreads((current) => {
				const withoutUpdated = current.filter((thread) => thread.pedidoId !== updatedThread.pedidoId)
				return [updatedThread, ...withoutUpdated]
			})
			setSelectedPedidoId(updatedThread.pedidoId ?? null)
			setChatDraft('')
			setActionMessage('Mensaje enviado al cliente.')
		} catch (err) {
			setError(err instanceof Error ? err.message : 'No se pudo enviar el mensaje al cliente')
		}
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
						<button type="button" className={section === 'resumen' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('resumen')}><SidebarIcon icon="bi-house-door-fill" />Resumen del dia</button>
						<button type="button" className={section === 'productos' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('productos')}><SidebarIcon icon="bi-box-seam" />Productos</button>
						<button type="button" className={section === 'pedidos' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('pedidos')}><SidebarIcon icon="bi-cart3" />Pedidos del dia <span className="emp-badge">{activeOrders.length} activos</span></button>
						<button type="button" className={section === 'cancelaciones' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('cancelaciones')}><SidebarIcon icon="bi-x-circle" />Cancelaciones <span className="emp-badge emp-badge--warn">{cancellationOrders.length}</span></button>
						<button type="button" className={section === 'chats' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('chats')}><SidebarIcon icon="bi-chat-dots" />Chat clientes <span className="emp-badge emp-badge--alert">{chatThreads.length}</span></button>
						<button type="button" className={section === 'reposicion' ? 'emp-nav__item emp-nav__item--active' : 'emp-nav__item'} onClick={() => setSection('reposicion')}><SidebarIcon icon="bi-arrow-repeat" />Reposicion</button>
					</nav>
				</div>

				<div className="emp-sidebar-footer">
					<button type="button" className="emp-logout" onClick={onLogout}><i className="bi bi-box-arrow-right me-2" aria-hidden="true" />Cerrar sesion</button>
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
								<span className="emp-search__icon" aria-hidden="true"><i className="bi bi-search" /></span>
								<input placeholder="Pedido, cliente, producto..." value={query} onChange={(event) => setQuery(event.target.value)} />
							</label>
						)}
						{section === 'pedidos' && (
							<label className="emp-search">
								<span className="emp-search__icon" aria-hidden="true"><i className="bi bi-upc-scan" /></span>
								<input placeholder="Buscar por tracking o ID..." value={trackingQuery} onChange={(event) => setTrackingQuery(event.target.value)} />
							</label>
						)}
						<button type="button" className="emp-location"><i className="bi bi-geo-alt-fill me-2" aria-hidden="true" />{employeeZone}</button>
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
								<PedidosDiaSection
								orders={filteredPendingOrders.slice(0, 6)}
								loading={loading}
								updatingOrderId={updatingOrderId}
								onStatusChange={handleStatusChange}
								emptyMessage="No hay pedidos asignados por ahora."
							/>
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
						<ProductosSection products={products} loading={loading} maxStock={maxStock} />
					</section>
				)}

				{section === 'pedidos' && (
					<section className="emp-panel">
						<div className="emp-panel__header">
							<h3>Pedidos del dia</h3>
							<span className="emp-muted">{filteredPendingByTracking.length + filteredAttendedByTracking.length} resultados</span>
						</div>
						<div className="emp-panel__header">
							<h3>Por atender</h3>
							<span className="emp-muted">{filteredPendingByTracking.length} pedidos</span>
						</div>
						<PedidosDiaSection
							orders={filteredPendingByTracking}
							loading={loading}
							updatingOrderId={updatingOrderId}
							onStatusChange={handleStatusChange}
							emptyMessage="No hay pedidos pendientes para mostrar."
						/>

						<div className="emp-panel__header" style={{ marginTop: '20px' }}>
							<h3>Atendidos</h3>
							<span className="emp-muted">{filteredAttendedByTracking.length} pedidos</span>
						</div>
						<PedidosDiaSection
							orders={filteredAttendedByTracking}
							loading={loading}
							updatingOrderId={updatingOrderId}
							onStatusChange={handleStatusChange}
							emptyMessage="No hay pedidos atendidos para mostrar."
						/>
					</section>
				)}

				{section === 'cancelaciones' && (
					<section className="emp-panel">
						<div className="emp-panel__header">
							<h3>Cancelaciones</h3>
							<span className="emp-muted">{cancellationOrders.length} solicitudes</span>
						</div>
						<CancelacionesSection orders={cancellationOrders} onApproveCancel={handleCancelOrder} />
					</section>
				)}

				{section === 'chats' && (
					<section className="emp-panel">
						<div className="emp-panel__header">
							<h3>Chat con clientes</h3>
							<span className="emp-muted">{chatThreads.length} conversaciones</span>
						</div>
						<ChatClienteSection
							chatThreads={chatThreads}
							selectedThread={selectedThread}
							chatDraft={chatDraft}
							onSelectThread={setSelectedPedidoId}
							onDraftChange={setChatDraft}
							onSendMessage={handleSendChatMessage}
						/>
					</section>
				)}

				{section === 'reposicion' && (
					<section className="emp-panel emp-panel--reposicion">
						<div className="emp-panel__header">
							<h3>Productos para reposicion</h3>
							<span className="emp-muted">{lowStockProducts.length} alertas</span>
						</div>
						<ReposicionSection products={lowStockProducts} maxStock={maxStock} />
					</section>
				)}
			</main>
		</div>
	)
}
