import { useEffect, useMemo, useState } from 'react'
import './RastreoProducto.css'
import type { TrackingStep } from '../../api/types'
import type { HistoryOrder } from './Historal_pedido'

type RastreoProductoProps = {
	orders: HistoryOrder[]
	initialOrderId?: string | number | null
	onBackToCatalog: () => void
	onOpenVendorChat: () => void
	hasVendorChat: boolean
}

function getOrderIdentity(order: HistoryOrder) {
	return String(order.codigo || order.id)
}

function getOrderStatus(order: HistoryOrder) {
	return String(order.estado || order.status || 'PENDIENTE').toUpperCase()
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

type OrderProductPreview = {
	name: string
	quantity: number
	image?: string | null
}

function getProductImageSource(product: unknown) {
	if (!product || typeof product !== 'object') {
		return null
	}

	const candidate = product as {
		image?: string
		imageUrl?: string
		imagen?: string
		imagenUrl?: string
		urlImagen?: string
		producto?: unknown
		detalle?: unknown
	}

	const nestedProduct = candidate.producto && typeof candidate.producto === 'object' ? (candidate.producto as { image?: string; imageUrl?: string; imagen?: string; imagenUrl?: string; urlImagen?: string }) : null
	const nestedDetail = candidate.detalle && typeof candidate.detalle === 'object' ? (candidate.detalle as { image?: string; imageUrl?: string; imagen?: string; imagenUrl?: string; urlImagen?: string }) : null

	return (
		candidate.image ||
		candidate.imageUrl ||
		candidate.imagen ||
		candidate.imagenUrl ||
		candidate.urlImagen ||
		nestedProduct?.image ||
		nestedProduct?.imageUrl ||
		nestedProduct?.imagen ||
		nestedProduct?.imagenUrl ||
		nestedProduct?.urlImagen ||
		nestedDetail?.image ||
		nestedDetail?.imageUrl ||
		nestedDetail?.imagen ||
		nestedDetail?.imagenUrl ||
		nestedDetail?.urlImagen ||
		null
	)
}

function getProductNameSource(product: unknown) {
	if (typeof product === 'string') {
		return product
	}

	if (product && typeof product === 'object' && 'nombre' in product) {
		return String((product as { nombre?: string }).nombre || '')
	}

	return ''
}

function getOrderProducts(order: HistoryOrder): OrderProductPreview[] {
	if (Array.isArray(order.detalles) && order.detalles.length > 0) {
		return order.detalles
			.map((detalle) => ({
				name: getProductNameSource(detalle.producto) || detalle.producto,
				quantity: detalle.cantidad,
				image: getProductImageSource(detalle.producto),
			}))
			.filter((product) => Boolean(product.name))
	}

	if (Array.isArray(order.items) && order.items.length > 0) {
		return order.items.map((item) => {
			if (typeof item.producto === 'string') {
				return {
					name: item.producto,
					quantity: item.cantidad,
					image: null,
				}
			}

			if (item.producto && typeof item.producto === 'object' && 'nombre' in item.producto) {
				return {
					name: item.producto.nombre,
					quantity: item.cantidad,
					image: getProductImageSource(item.producto),
				}
			}

			return {
				name: `Producto #${item.productoId}`,
				quantity: item.cantidad,
				image: null,
			}
		})
	}

	return []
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

function getStatusLabel(status: string) {
	const normalizedStatus = status.toUpperCase()

	if (normalizedStatus === 'ENTREGADO') {
		return 'Entregado'
	}

	if (normalizedStatus === 'CANCELADO') {
		return 'Cancelado'
	}

	if (normalizedStatus === 'SOLICITUD_CANCELACION') {
		return 'Solicitud de cancelación'
	}

	if (normalizedStatus === 'EN_RUTA') {
		return 'En ruta'
	}

	if (normalizedStatus === 'DESPACHADO') {
		return 'Despachado'
	}

	if (normalizedStatus === 'EN_PROCESO') {
		return 'En proceso'
	}

	return 'Pendiente'
}

function buildTrackingSteps(order: HistoryOrder): TrackingStep[] {
	if (Array.isArray(order.seguimiento) && order.seguimiento.length > 0) {
		return order.seguimiento.map((step) => ({
			title: step.titulo,
			description: step.descripcion || step.estado,
			done: Boolean(step.completado),
			time: step.creadoEn ? new Intl.DateTimeFormat('es-PE', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(step.creadoEn)) : undefined,
		}))
	}

	return []
}

function getOrderEta(order: HistoryOrder) {
	if (order.fechaEntrega) {
		return new Intl.DateTimeFormat('es-PE', {
			dateStyle: 'medium',
			timeStyle: 'short',
		}).format(new Date(order.fechaEntrega))
	}

	return 'Sin fecha estimada'
}

export default function RastreoProducto({
	orders,
	initialOrderId,
	onBackToCatalog,
	onOpenVendorChat,
	hasVendorChat,
}: RastreoProductoProps) {
	const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)

	useEffect(() => {
		if (selectedOrderId == null) {
			return
		}

		const currentSelectionExists = orders.some((order) => getOrderIdentity(order) === selectedOrderId)
		if (!currentSelectionExists) {
			setSelectedOrderId(null)
		}
	}, [orders, selectedOrderId])

	const selectedOrder = useMemo(
		() => (selectedOrderId ? orders.find((order) => getOrderIdentity(order) === selectedOrderId) ?? null : null),
		[orders, selectedOrderId],
	)

	const selectedStatus = selectedOrder ? getOrderStatus(selectedOrder) : 'PENDIENTE'
	const selectedSteps = selectedOrder ? buildTrackingSteps(selectedOrder) : []
	const completedSteps = selectedSteps.filter((step) => step.done).length
	const progress = selectedSteps.length > 0 ? completedSteps / selectedSteps.length : 0
	const activeStepIndex = selectedSteps.findIndex((step) => !step.done)
	const activeStep = activeStepIndex >= 0 ? selectedSteps[activeStepIndex] : selectedSteps[selectedSteps.length - 1]
	const isComplete = selectedStatus === 'ENTREGADO'
	const statusLabel = getStatusLabel(selectedStatus)
	const chatLabel = hasVendorChat ? 'Hablar con empleado' : 'Chat no disponible aún'
	const orderId = selectedOrder ? getOrderIdentity(selectedOrder) : 'Sin pedido'
	const eta = selectedOrder ? getOrderEta(selectedOrder) : 'Sin fecha estimada'
	const orderTone = selectedOrder ? getStatusTone(selectedStatus) : 'warn'
	const selectedDriver = selectedOrder?.empleado || selectedOrder?.cliente || null
	const selectedAddress = selectedOrder?.direccionEntrega || selectedOrder?.zona || 'Dirección no registrada'
	const orderProducts = selectedOrder ? getOrderProducts(selectedOrder) : []
	const visibleProducts = orderProducts.slice(0, 4)
	const remainingProducts = orderProducts.length - visibleProducts.length
	const showMap = Boolean(selectedOrder && selectedStatus !== 'CANCELADO' && selectedStatus !== 'SOLICITUD_CANCELACION')
	const selectedOrderToneClass = `tracking-status-chip tracking-status-chip--${orderTone}`

	function getMapSubtitle() {
		if (isComplete) {
			return 'Pedido entregado'
		}

		if (activeStep) {
			return activeStep.title
		}

		return 'Seguimiento pendiente'
	}

	if (orders.length === 0) {
		return (
			<section className="client-section-panel tracking-view">
				<div className="tracking-empty tracking-empty--large">
					<i className="bi bi-box-seam" aria-hidden="true" />
					<h3>No hay pedidos para rastrear</h3>
					<p>Cuando hagas una compra y el backend devuelva un pedido, aquí aparecerá el seguimiento real.</p>
					<button type="button" className="tracking-actions__ghost btn btn-outline-success px-4" onClick={onBackToCatalog}>
						Volver al catálogo
					</button>
				</div>
			</section>
		)
	}

	return (
		<section className="client-section-panel tracking-view">
			<div className="tracking-header compact-header">
				<div>
					<p className="tracking-header__eyebrow mb-1">Seguimiento</p>
					<h2 className="tracking-header__title mb-0">Pedidos recientes</h2>
				</div>
				<button type="button" className="btn btn-outline-success btn-sm tracking-actions__ghost" onClick={onBackToCatalog}>
					Volver al catálogo
				</button>
			</div>

			<div className="tracking-order-list">
				{orders.map((order) => {
					const status = getOrderStatus(order)
					const orderIdValue = getOrderIdentity(order)
					const isSelected = orderIdValue === orderId
					const cardSteps = buildTrackingSteps(order)
					const cardProgress = cardSteps.length > 0 ? cardSteps.filter((step) => step.done).length / cardSteps.length : 0
					const cardTone = getStatusTone(status)
					const products = getOrderProducts(order)
					const visibleProducts = products.slice(0, 3)
					const remainingProducts = products.length - visibleProducts.length

					return (
						<article key={orderIdValue} className={isSelected ? 'tracking-order-card tracking-order-card--selected' : 'tracking-order-card'}>
							<button
								type="button"
								className="tracking-order-card__summary"
								aria-expanded={isSelected}
								onClick={() => setSelectedOrderId((current) => (current === orderIdValue ? null : orderIdValue))}
							>
								<div className="tracking-order-card__summary-top">
									<div>
										<strong>{order.codigo || order.id}</strong>
										<span>{formatOrderDate(order)}</span>
									</div>
									<span className={`tracking-status-chip tracking-status-chip--${cardTone}`}>{getStatusLabel(status)}</span>
								</div>
								<div className="tracking-order-card__summary-products">
									{visibleProducts.length > 0 ? visibleProducts.map((product, index) => (
										<span key={`${orderIdValue}-${index}`} className="tracking-order-chip tracking-order-chip--preview">
											{product.image ? (
												<img src={product.image} alt={product.name} className="tracking-order-chip__image" />
											) : (
												<span className="tracking-order-chip__fallback" aria-hidden="true">
													{product.name.slice(0, 1).toUpperCase()}
												</span>
											)}
											<span className="tracking-order-chip__label">{product.name}</span>
											<span className="tracking-order-chip__qty">×{product.quantity}</span>
										</span>
									)) : (
										<span className="tracking-order-chip tracking-order-chip--empty">Sin detalle de productos</span>
									)}
									{remainingProducts > 0 && <span className="tracking-order-chip tracking-order-chip--more">+{remainingProducts}</span>}
								</div>
								<div className="tracking-order-card__summary-bottom">
									<div className="tracking-progress tracking-progress--compact" aria-label={`Progreso del pedido ${Math.round(cardProgress * 100)}%`}>
										<div className="tracking-progress__bar" style={{ width: `${cardProgress * 100}%` }} />
									</div>
									<div className="tracking-order-card__summary-meta">
										<span>{Math.round(cardProgress * 100)}%</span>
										<small>{cardSteps.length > 0 ? 'Seguimiento real del backend' : 'Sin eventos todavía'}</small>
									</div>
								</div>
							</button>

							<div className={isSelected ? 'tracking-order-card__detail tracking-order-card__detail--open' : 'tracking-order-card__detail'}>
								{isSelected && (
									<>
										<div className="tracking-detail-strip tracking-detail-strip--status">
											<div>
												<span>Entrega estimada</span>
												<strong>{eta}</strong>
											</div>
											<div>
												<span>Dirección</span>
												<strong>{selectedAddress}</strong>
											</div>
											<div>
												<span>Estado</span>
												<strong>{statusLabel}</strong>
											</div>
										</div>

										{showMap && (
											<div className="tracking-map-card">
												<div className="tracking-map-card__surface tracking-map-card__surface--compact" aria-hidden="true">
													<div className="tracking-map-grid" />
													<svg className="tracking-map-route" viewBox="0 0 520 240" preserveAspectRatio="none">
														<path d="M 48 174 C 106 148, 156 118, 206 102 C 262 84, 304 88, 354 74 C 398 62, 438 48, 474 42" />
													</svg>

													<div className="tracking-pin tracking-pin--origin">
														<span className="tracking-pin__icon"><i className="bi bi-shop-window" aria-hidden="true" /></span>
														<span className="tracking-pin__label">Almacén</span>
													</div>

													<div className="tracking-pin tracking-pin--destination">
														<span className="tracking-pin__icon"><i className="bi bi-geo-alt-fill" aria-hidden="true" /></span>
														<span className="tracking-pin__label">Tu dirección</span>
													</div>

													{!isComplete && (
														<div className="tracking-truck">
															<i className="bi bi-truck" aria-hidden="true" />
														</div>
													)}

													<div className={`tracking-map-card__badge tracking-map-card__badge--${cardTone}`}>
														<i className="bi bi-clock-history" aria-hidden="true" />
														<span>{cardSteps.length > 0 ? (isComplete ? 'Pedido entregado' : activeStep ? activeStep.title : 'Seguimiento pendiente') : 'Sin seguimiento'}</span>
													</div>
												</div>
											</div>
										)}

										<div className="tracking-detail-grid">
											{selectedDriver && (
												<div className="tracking-driver-card">
													<div className="tracking-driver-card__avatar">{String(selectedDriver).slice(0, 2).toUpperCase()}</div>
													<div className="tracking-driver-card__info">
														<strong>{String(selectedDriver)}</strong>
														<span>Empleado asignado</span>
													</div>
													<a href={selectedOrder?.empleado ? undefined : undefined} className="tracking-driver-card__call btn btn-success btn-sm">
														<i className="bi bi-telephone" aria-hidden="true" />
														Llamar
													</a>
												</div>
											)}

											<div className="tracking-products-card">
												<div className="tracking-products-card__title">Productos en este pedido</div>
												<div className="tracking-products-card__list">
													{orderProducts.length > 0 ? orderProducts.map((product, index) => (
														<div key={`${orderIdValue}-prod-${index}`} className="tracking-product-row">
															<div className="tracking-product-row__media">
																{product.image ? (
																	<img src={product.image} alt={product.name} className="tracking-product-row__image" />
																) : (
																	<span className="tracking-product-row__image tracking-product-row__image--fallback" aria-hidden="true">
																		{product.name.slice(0, 1).toUpperCase()}
																	</span>
																)}
																<span className="tracking-product-row__name">{product.name}</span>
															</div>
															<span className="tracking-product-row__qty">×{product.quantity}</span>
														</div>
													)) : (
														<div className="tracking-product-row tracking-product-row--empty">Sin detalle de productos</div>
													)}
												</div>
											</div>
										</div>

										<div className="tracking-timeline-card">
											<div className="tracking-timeline-card__header">
												<h3>Historial de seguimiento</h3>
												<p>Actualización paso a paso del backend.</p>
											</div>
											<div className="tracking-timeline">
												{selectedSteps.length > 0 ? selectedSteps.map((step, index) => {
													const isDone = step.done
													const isActive = !step.done && activeStepIndex === index
													const isLast = index === selectedSteps.length - 1

													return (
														<article
															key={`${step.title}-${index}`}
															className={isDone ? 'tracking-step tracking-step--done' : isActive ? 'tracking-step tracking-step--active' : 'tracking-step'}
														>
															{!isLast && <span className={isDone ? 'tracking-step__line tracking-step__line--done' : 'tracking-step__line'} aria-hidden="true" />}
															<div className="tracking-dot" aria-hidden="true">
																{isDone ? <i className="bi bi-check-lg" aria-hidden="true" /> : index + 1}
															</div>
															<div className="tracking-step__content">
																<div className="tracking-step__heading">
																	<h4>{step.title}</h4>
																	{isActive && <span className="tracking-step__pill">Ahora</span>}
																</div>
																<p>{step.description}</p>
																{step.time && (
																	<span className="tracking-step__time">
																		<i className="bi bi-clock" aria-hidden="true" />
																		{step.time}
																	</span>
																)}
															</div>
														</article>
													)
												}) : (
													<div className="tracking-empty tracking-empty--inline">
														<i className="bi bi-box-seam" aria-hidden="true" />
														<h3>Sin seguimiento registrado</h3>
														<p>Este pedido todavía no tiene eventos de seguimiento cargados por el backend.</p>
													</div>
												)}
											</div>
										</div>

										<div className="tracking-actions d-flex gap-2 flex-wrap">
											<button type="button" className="btn btn-success tracking-actions__primary" onClick={onOpenVendorChat} disabled={!hasVendorChat}>
												{chatLabel}
											</button>
											<button type="button" className="btn btn-outline-success tracking-actions__ghost" onClick={onBackToCatalog}>
												Volver al catálogo
											</button>
										</div>
									</>
								)}
							</div>
						</article>
					)
				})}
			</div>
		</section>
	)
}

