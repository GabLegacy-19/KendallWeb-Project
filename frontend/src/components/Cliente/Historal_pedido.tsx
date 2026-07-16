import { useMemo, useState, type FormEvent } from 'react'
import './Historial_pedido.css'
import type { OrderHistoryItem, Pedido } from '../../api/types'

export type HistoryOrder = Partial<OrderHistoryItem> & Partial<Pedido> & {
	id: string | number
	total: number
}

type HistorialPedidoProps = {
	orders: HistoryOrder[]
	onRequestCancelOrder: (orderId: number, motivo: string) => Promise<void>
}

const orderStatusLabels: Record<string, string> = {
	PENDIENTE: 'Pendiente',
	EN_PROCESO: 'En proceso',
	DESPACHADO: 'Despachado',
	EN_RUTA: 'En ruta',
	ENTREGADO: 'Entregado',
	SOLICITUD_CANCELACION: 'Solicitud de cancelacion',
	CANCELADO: 'Cancelado',
}

const cancelableStatuses = new Set(['PENDIENTE', 'EN_PROCESO', 'DESPACHADO'])

function getOrderStatus(order: HistoryOrder) {
	return order.estado || order.status || 'PENDIENTE'
}

function getStatusTone(status: string) {
	if (status === 'ENTREGADO') {
		return 'ok'
	}
	if (status === 'CANCELADO' || status === 'SOLICITUD_CANCELACION') {
		return 'danger'
	}
	if (status === 'EN_RUTA') {
		return 'info'
	}
	return 'warn'
}

function formatOrderDate(order: HistoryOrder) {
	const value = order.date || order.creadoEn || order.fechaCreacion
	if (!value) {
		return 'Sin fecha'
	}

	return new Intl.DateTimeFormat('es-PE', {
		dateStyle: 'medium',
		timeStyle: 'short',
	}).format(new Date(value))
}

function getOrderProducts(order: HistoryOrder): string[] {
	if (Array.isArray(order.detalles) && order.detalles.length > 0) {
		return order.detalles.map((detalle) => detalle.producto).filter(Boolean)
	}

	if (Array.isArray(order.items) && order.items.length > 0) {
		return order.items.map((item) => {
			if (typeof item.producto === 'string') {
				return item.producto
			}
			if (item.producto && typeof item.producto === 'object' && 'nombre' in item.producto) {
				return item.producto.nombre
			}
			return `Producto #${item.productoId}`
		})
	}

	return []
}

function canRequestCancel(order: HistoryOrder) {
	return cancelableStatuses.has(getOrderStatus(order))
}

function buildSummary(orders: HistoryOrder[]) {
	const paidOrders = orders.filter((order) => getOrderStatus(order) === 'ENTREGADO')
	const canceledOrders = orders.filter((order) => ['CANCELADO', 'SOLICITUD_CANCELACION'].includes(getOrderStatus(order)))
	const totalSpent = paidOrders.reduce((acc, order) => acc + Number(order.total || 0), 0)

	return {
		paidCount: paidOrders.length,
		canceledCount: canceledOrders.length,
		totalSpent,
	}
}

export default function HistorialPedido({
	orders,
	onRequestCancelOrder,
}: HistorialPedidoProps) {
	const [filter, setFilter] = useState<'todos' | 'entregado' | 'cancelado'>('todos')
	const [cancelingId, setCancelingId] = useState<string | number | null>(null)
	const [selectedOrder, setSelectedOrder] = useState<HistoryOrder | null>(null)
	const [cancelReason, setCancelReason] = useState('')
	const [cancelError, setCancelError] = useState<string | null>(null)

	const summary = useMemo(() => buildSummary(orders), [orders])

	const filteredOrders = useMemo(() => {
		if (filter === 'todos') {
			return orders
		}

		if (filter === 'entregado') {
			return orders.filter((order) => getOrderStatus(order) === 'ENTREGADO')
		}

		return orders.filter((order) => ['CANCELADO', 'SOLICITUD_CANCELACION'].includes(getOrderStatus(order)))
	}, [orders, filter])

	function openCancelModal(order: HistoryOrder) {
		setSelectedOrder(order)
		setCancelReason('')
		setCancelError(null)
	}

	function closeCancelModal() {
		if (cancelingId) {
			return
		}
		setSelectedOrder(null)
		setCancelReason('')
		setCancelError(null)
	}

	async function handleCancelSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()

		if (!selectedOrder) {
			return
		}

		if (cancelReason.trim().length < 8) {
			setCancelError('Describe brevemente el motivo, minimo 8 caracteres.')
			return
		}

		try {
			setCancelingId(selectedOrder.id)
			await onRequestCancelOrder(Number(selectedOrder.id), cancelReason.trim())
			closeCancelModal()
		} catch (err) {
			setCancelError(err instanceof Error ? err.message : 'No se pudo enviar la solicitud de cancelacion.')
		} finally {
			setCancelingId(null)
		}
	}

	if (orders.length === 0) {
		return (
			<section className="historial-wrap">
				<div className="historial-empty">
					<i className="bi bi-bag-x"></i>
					<h3>Aun no tienes pedidos</h3>
					<p>Cuando realices tu primera compra, aqui aparecera el historial completo.</p>
				</div>
			</section>
		)
	}

	return (
		<section className="historial-wrap">
			<div className="historial-summary-grid">
				<article className="historial-summary-card historial-summary-card--ok">
					<strong>{summary.paidCount}</strong>
					<span>Pedidos entregados</span>
				</article>
				<article className="historial-summary-card historial-summary-card--danger">
					<strong>{summary.canceledCount}</strong>
					<span>Cancelados o en revision</span>
				</article>
				<article className="historial-summary-card historial-summary-card--total">
					<strong>S/ {summary.totalSpent.toFixed(2)}</strong>
					<span>Total invertido</span>
				</article>
			</div>

			<div className="historial-filters" role="tablist" aria-label="Filtrar historial de pedidos">
				<button type="button" className={filter === 'todos' ? 'historial-pill historial-pill--active' : 'historial-pill'} onClick={() => setFilter('todos')}>
					Todos
				</button>
				<button type="button" className={filter === 'entregado' ? 'historial-pill historial-pill--active' : 'historial-pill'} onClick={() => setFilter('entregado')}>
					Entregados
				</button>
				<button type="button" className={filter === 'cancelado' ? 'historial-pill historial-pill--active' : 'historial-pill'} onClick={() => setFilter('cancelado')}>
					Cancelados
				</button>
			</div>

			<div className="historial-list">
				{filteredOrders.map((order) => {
					const status = getOrderStatus(order)
					const products = getOrderProducts(order)
					const visibleProducts = products.slice(0, 4)
					const remainingProducts = products.length - visibleProducts.length

					return (
						<article key={order.id} className="historial-order-card">
							<header className="historial-order-header">
								<div>
									<p className="historial-order-code">Pedido {order.codigo || order.id}</p>
									<p className="historial-order-date">{formatOrderDate(order)}</p>
								</div>
								<div className="historial-order-meta">
									<strong>S/ {Number(order.total || 0).toFixed(2)}</strong>
									<span className={`historial-status historial-status--${getStatusTone(status)}`}>
										{orderStatusLabels[status] || status}
									</span>
								</div>
							</header>

							<div className="historial-products-preview">
								{visibleProducts.length > 0 ? (
									<>
										{visibleProducts.map((productName, index) => (
											<span key={`${order.id}-${index}`} className="historial-product-chip">{productName}</span>
										))}
										{remainingProducts > 0 && (
											<span className="historial-product-chip historial-product-chip--more">+{remainingProducts} mas</span>
										)}
									</>
								) : (
									<span className="historial-product-chip historial-product-chip--empty">Sin detalle de productos</span>
								)}
							</div>

							<div className="historial-order-actions">
								{canRequestCancel(order) ? (
									<button
										type="button"
										className="historial-cancel-button"
										disabled={cancelingId === order.id}
										onClick={() => openCancelModal(order)}
									>
										{cancelingId === order.id ? 'Enviando...' : 'Solicitar cancelacion'}
									</button>
								) : (
									<span className="historial-cancel-muted">No disponible para este estado</span>
								)}
							</div>
						</article>
					)
				})}
			</div>

			{selectedOrder && (
				<div className="historial-cancel-modal-backdrop" role="presentation" onClick={closeCancelModal}>
					<div className="historial-cancel-modal" role="dialog" aria-modal="true" aria-labelledby="cancel-modal-title" onClick={(event) => event.stopPropagation()}>
						<header className="historial-cancel-modal__header">
							<div>
								<span>Solicitud de cancelacion</span>
								<h4 id="cancel-modal-title">Cancelar pedido {selectedOrder.codigo || selectedOrder.id}</h4>
							</div>
							<button type="button" aria-label="Cerrar" onClick={closeCancelModal} disabled={Boolean(cancelingId)}>x</button>
						</header>

						<div className="historial-cancel-modal__summary">
							<div>
								<span>Estado actual</span>
								<strong>{orderStatusLabels[getOrderStatus(selectedOrder)] || getOrderStatus(selectedOrder)}</strong>
							</div>
							<div>
								<span>Total</span>
								<strong>S/ {Number(selectedOrder.total || 0).toFixed(2)}</strong>
							</div>
						</div>

						<form className="historial-cancel-modal__form" onSubmit={handleCancelSubmit}>
							<label>
								Motivo de cancelacion
								<textarea
									value={cancelReason}
									onChange={(event) => {
										setCancelReason(event.target.value)
										setCancelError(null)
									}}
									placeholder="Ejemplo: cambie de producto, ya no necesito el pedido, error en la direccion..."
									rows={4}
									disabled={Boolean(cancelingId)}
									autoFocus
								/>
							</label>
							{cancelError && <p className="historial-cancel-modal__error">{cancelError}</p>}
							<p className="historial-cancel-modal__note">El empleado revisara tu solicitud antes de confirmar la cancelacion definitiva.</p>

							<div className="historial-cancel-modal__actions">
								<button type="button" className="historial-cancel-modal__secondary" onClick={closeCancelModal} disabled={Boolean(cancelingId)}>
									Volver
								</button>
								<button type="submit" className="historial-cancel-modal__primary" disabled={Boolean(cancelingId)}>
									{cancelingId ? 'Enviando solicitud...' : 'Enviar solicitud'}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</section>
	)
}
