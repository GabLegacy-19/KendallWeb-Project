import { useEffect, useMemo, useState } from 'react'
import RastreoProducto from './RastreoProducto'
import './Perfil.css'
import type { AssignedEmployeeChat, ChatMessage, ClientSection, OrderHistoryItem, Pedido, Product, TrackingStep } from '../../api/types'
import { getAllRegionalEmployees, getZonaLabel } from '../../api/regionales'

type HistoryOrder = Partial<OrderHistoryItem> & Partial<Pedido> & {
	id: string | number
	total: number
}

type EditableUsuario = {
	id: number
	nombres: string
	apellidos: string
	email: string
	telefono?: string
	direccion?: string
	zonaId?: number
}

type PerfilProps = {
	mode: Extract<ClientSection, 'perfil' | 'historial' | 'chat-vendedor' | 'rastreo'>
	usuario: EditableUsuario | null
	products: Product[]
	orders: HistoryOrder[]
	trackingOrderId: string
	trackingEta: string
	trackingSteps: TrackingStep[]
	vendorMessages: ChatMessage[]
	onSendVendorMessage: (text: string) => void
	assignedEmployees?: AssignedEmployeeChat[]
	selectedEmployeeId?: string
	onSelectEmployee?: (employeeId: string) => void
	onRequestCancelOrder: (orderId: number, motivo: string) => Promise<void>
	onGoVendorChat: () => void
	onNavigateSection: (section: ClientSection) => void
	onGoCatalog: () => void
}

const profileTabs: Array<{ key: PerfilProps['mode']; label: string; icon: string }> = [
	{ key: 'perfil', label: 'Mi perfil', icon: 'bi-person-fill' },
	{ key: 'historial', label: 'Historial de compras', icon: 'bi-clock-history' },
	{ key: 'rastreo', label: 'Rastreo', icon: 'bi-geo-alt-fill' },
	{ key: 'chat-vendedor', label: 'Chat con empleado', icon: 'bi-chat-dots-fill' },
]

function ProfileOverview({ usuario }: { usuario: EditableUsuario | null }) {
	const [isEditing, setIsEditing] = useState(false)
	const [formData, setFormData] = useState(usuario || { id: 0, nombres: '', apellidos: '', email: '', telefono: '', direccion: '', zonaId: 0 })
	const [isSaving, setIsSaving] = useState(false)

	if (!usuario) {
		return (
			<div className="perfil-no-user">
				<i className="bi bi-person-slash"></i>
				<p>No hay usuario autenticado.</p>
			</div>
		)
	}

	const initials = `${usuario.nombres[0]}${usuario.apellidos[0]}`.toUpperCase()

	function handleChange(field: keyof typeof formData, value: string) {
		setFormData((prev) => ({ ...prev, [field]: value }))
	}

	async function handleSave() {
		setIsSaving(true)
		// Aquí iría la llamada a la API para actualizar
		await new Promise((resolve) => setTimeout(resolve, 600))
		setIsSaving(false)
		setIsEditing(false)
	}

	return (
		<>
			{/* Header con avatar y info básica */}
			<div className="perfil-header">
				<div className="perfil-header__avatar">
					<span>{initials}</span>
				</div>
				<div className="perfil-header__info">
					<h1>{usuario.nombres} {usuario.apellidos}</h1>
					<p>Cliente desde enero 2024 • {getZonaLabel(usuario.zonaId)}</p>
				</div>
				<button 
					type="button" 
					className={`perfil-header__btn ${isEditing ? 'perfil-header__btn--cancel' : 'perfil-header__btn--edit'}`}
					onClick={() => isEditing ? (setFormData(usuario), setIsEditing(false)) : setIsEditing(true)}
				>
					<i className={`bi ${isEditing ? 'bi-x-lg' : 'bi-pencil-square'}`}></i>
					{isEditing ? 'Cancelar' : 'Editar'}
				</button>
			</div>

			{/* Resumen de cuenta */}
			<div className="perfil-summary">
				<div className="perfil-summary__card perfil-summary__card--paid">
					<span className="perfil-summary__number">14</span>
					<span className="perfil-summary__label">Compras pagadas</span>
				</div>
				<div className="perfil-summary__card perfil-summary__card--canceled">
					<span className="perfil-summary__number">3</span>
					<span className="perfil-summary__label">Canceladas</span>
				</div>
				<div className="perfil-summary__card perfil-summary__card--total">
					<span className="perfil-summary__label">Total invertido</span>
					<span className="perfil-summary__amount">S/. 315.60</span>
				</div>
			</div>

			{/* Información personal */}
			<div className={`perfil-info-card ${isEditing ? 'perfil-info-card--editing' : ''}`}>
				<h3>
					<i className="bi bi-info-circle"></i>
					Información personal
				</h3>

				{isEditing ? (
					<div className="perfil-form">
						<div className="perfil-form__row">
							<div className="perfil-form__group">
								<label>Nombre</label>
								<input
									type="text"
									value={formData.nombres}
									onChange={(e) => handleChange('nombres', e.target.value)}
									disabled
									className="perfil-form__input"
								/>
							</div>
							<div className="perfil-form__group">
								<label>Apellido</label>
								<input
									type="text"
									value={formData.apellidos}
									onChange={(e) => handleChange('apellidos', e.target.value)}
									disabled
									className="perfil-form__input"
								/>
							</div>
						</div>

						<div className="perfil-form__group">
							<label>Correo electrónico</label>
							<input
								type="email"
								value={formData.email}
								onChange={(e) => handleChange('email', e.target.value)}
								className="perfil-form__input"
							/>
						</div>

						<div className="perfil-form__group">
							<label>Teléfono</label>
							<input
								type="tel"
								value={formData.telefono || ''}
								onChange={(e) => handleChange('telefono', e.target.value)}
								placeholder="(+51) 123-4567"
								className="perfil-form__input"
							/>
						</div>

						<div className="perfil-form__group">
							<label>Dirección</label>
							<input
								type="text"
								value={formData.direccion || ''}
								onChange={(e) => handleChange('direccion', e.target.value)}
								placeholder="Calle, número, distrito..."
								className="perfil-form__input"
							/>
						</div>

						<div className="perfil-form__group">
							<label>Zona</label>
							<select value={formData.zonaId || 0} onChange={(e) => handleChange('zonaId', e.target.value)} className="perfil-form__input">
								<option value="0">Selecciona una zona</option>
								<option value="1">Norte chico</option>
								<option value="2">La libertad</option>
								<option value="3">Ancash</option>
							</select>
						</div>

						<div className="perfil-form__actions">
							<button type="button" className="perfil-form__cancel" onClick={() => setIsEditing(false)}>
								Descartar cambios
							</button>
							<button type="button" className="perfil-form__submit" onClick={handleSave} disabled={isSaving}>
								<i className={`bi ${isSaving ? 'bi-hourglass-split' : 'bi-check-lg'}`}></i>
								{isSaving ? 'Guardando...' : 'Guardar cambios'}
							</button>
						</div>
					</div>
				) : (
					<div className="perfil-info-display">
						<div className="perfil-info-row">
							<span className="perfil-info-label">
								<i className="bi bi-person"></i>
								Nombre
							</span>
							<span className="perfil-info-value">{usuario.nombres} {usuario.apellidos}</span>
						</div>
						<div className="perfil-info-row">
							<span className="perfil-info-label">
								<i className="bi bi-envelope"></i>
								Correo
							</span>
							<span className="perfil-info-value">{usuario.email}</span>
						</div>
						<div className="perfil-info-row">
							<span className="perfil-info-label">
								<i className="bi bi-telephone"></i>
								Teléfono
							</span>
							<span className="perfil-info-value">{usuario.telefono || 'No especificado'}</span>
						</div>
						<div className="perfil-info-row">
							<span className="perfil-info-label">
								<i className="bi bi-geo-alt"></i>
								Zona
							</span>
							<span className="perfil-info-value">{getZonaLabel(usuario.zonaId)}</span>
						</div>
						<div className="perfil-info-row">
							<span className="perfil-info-label">
								<i className="bi bi-houses"></i>
								Dirección
							</span>
							<span className="perfil-info-value">{usuario.direccion || 'No especificada'}</span>
						</div>
					</div>
				)}
			</div>
		</>
	)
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

function getOrderStatus(order: HistoryOrder) {
	return order.estado || order.status || 'PENDIENTE'
}

function canRequestCancel(order: HistoryOrder) {
	return ['PENDIENTE', 'EN_PROCESO', 'DESPACHADO'].includes(getOrderStatus(order))
}

function PurchaseHistory({
	orders,
	onRequestCancelOrder,
}: {
	orders: HistoryOrder[]
	onRequestCancelOrder: (orderId: number, motivo: string) => Promise<void>
}) {
	const [cancelingId, setCancelingId] = useState<string | number | null>(null)
	const [selectedOrder, setSelectedOrder] = useState<HistoryOrder | null>(null)
	const [cancelReason, setCancelReason] = useState('')
	const [cancelError, setCancelError] = useState<string | null>(null)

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

	async function handleCancelSubmit(event: React.FormEvent<HTMLFormElement>) {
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

	return (
		<div className="perfil-card">
			<h3>Historial de compra</h3>
			<p className="perfil-helper">Puedes solicitar cancelacion si el pedido aun no fue entregado.</p>
			<table className="perfil-table">
				<thead>
					<tr>
						<th>Orden</th>
						<th>Fecha</th>
						<th>Estado</th>
						<th>Total</th>
						<th>Accion</th>
					</tr>
				</thead>
				<tbody>
					{orders.map((order) => (
						<tr key={order.id}>
							<td>{order.codigo || order.id}</td>
							<td>{formatOrderDate(order)}</td>
							<td>
								<span className={`perfil-status perfil-status--${getOrderStatus(order).toLowerCase().replaceAll('_', '-')}`}>
									{orderStatusLabels[getOrderStatus(order)] || getOrderStatus(order)}
								</span>
							</td>
							<td>S/ {order.total.toFixed(2)}</td>
							<td>
								{canRequestCancel(order) ? (
									<button
										type="button"
										className="perfil-action-button perfil-action-button--danger"
										disabled={cancelingId === order.id}
										onClick={() => openCancelModal(order)}
									>
										{cancelingId === order.id ? 'Enviando...' : 'Solicitar cancelacion'}
									</button>
								) : (
									<span className="perfil-muted">No disponible</span>
								)}
							</td>
						</tr>
					))}
				</tbody>
			</table>

			{selectedOrder && (
				<div className="cancel-modal-backdrop" role="presentation" onClick={closeCancelModal}>
					<div className="cancel-modal" role="dialog" aria-modal="true" aria-labelledby="cancel-modal-title" onClick={(event) => event.stopPropagation()}>
						<header className="cancel-modal__header">
							<div>
								<span>Solicitud de cancelacion</span>
								<h4 id="cancel-modal-title">Cancelar pedido {selectedOrder.codigo || selectedOrder.id}</h4>
							</div>
							<button type="button" aria-label="Cerrar" onClick={closeCancelModal} disabled={Boolean(cancelingId)}>×</button>
						</header>

						<div className="cancel-modal__summary">
							<div>
								<span>Estado actual</span>
								<strong>{orderStatusLabels[getOrderStatus(selectedOrder)] || getOrderStatus(selectedOrder)}</strong>
							</div>
							<div>
								<span>Total</span>
								<strong>S/ {selectedOrder.total.toFixed(2)}</strong>
							</div>
						</div>

						<form className="cancel-modal__form" onSubmit={handleCancelSubmit}>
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
							{cancelError && <p className="cancel-modal__error">{cancelError}</p>}
							<p className="cancel-modal__note">El empleado revisara tu solicitud antes de confirmar la cancelacion definitiva.</p>

							<div className="cancel-modal__actions">
								<button type="button" className="cancel-modal__secondary" onClick={closeCancelModal} disabled={Boolean(cancelingId)}>
									Volver
								</button>
								<button type="submit" className="cancel-modal__primary" disabled={Boolean(cancelingId)}>
									{cancelingId ? 'Enviando solicitud...' : 'Enviar solicitud'}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</div>
	)
}

function TrackingView({
	orderId,
	eta,
	steps,
	onOpenVendorChat,
	onGoCatalog,
}: {
	orderId: string
	eta: string
	steps: TrackingStep[]
	onOpenVendorChat: () => void
	onGoCatalog: () => void
}) {
	return (
		<div className="perfil-tracking-wrap">
			<RastreoProducto
				orderId={orderId}
				eta={eta}
				steps={steps}
				onBackToCatalog={onGoCatalog}
				onOpenVendorChat={onOpenVendorChat}
			/>
		</div>
	)
}

function VendorChat({
	messages,
	onSend,
	assignedEmployees = [],
	selectedEmployeeId,
	onSelectEmployee,
}: {
	messages: ChatMessage[]
	onSend: (text: string) => void
	assignedEmployees?: AssignedEmployeeChat[]
	selectedEmployeeId?: string
	onSelectEmployee?: (employeeId: string) => void
}) {
	const [message, setMessage] = useState('')
	const activeEmployee = assignedEmployees.find((employee) => employee.employeeId === selectedEmployeeId) ?? assignedEmployees[0]

	useEffect(() => {
		if (!assignedEmployees.length) {
			return
		}
		if (!selectedEmployeeId || !assignedEmployees.some((employee) => employee.employeeId === selectedEmployeeId)) {
			onSelectEmployee?.(assignedEmployees[0].employeeId)
		}
	}, [assignedEmployees, onSelectEmployee, selectedEmployeeId])

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (!message.trim() || !activeEmployee) {
			return
		}
		onSend(message.trim())
		setMessage('')
	}

	const chatMessages = activeEmployee?.messages.length ? activeEmployee.messages : messages

	return (
		<div className="perfil-card">
			<div className="perfil-card__header">
				<div>
					<h3>Chat con tu empleado asignado</h3>
					<p>Tu conversación aparece aquí con el contacto activo del pedido.</p>
				</div>
			</div>

			{assignedEmployees.length > 0 && (
				<div className="chat-contact-list">
					{assignedEmployees.map((employee) => (
						<button
							type="button"
							key={employee.employeeId}
							className={employee.employeeId === selectedEmployeeId ? 'chat-contact chat-contact--active' : 'chat-contact'}
							onClick={() => onSelectEmployee?.(employee.employeeId)}
						>
							<span>{employee.employeeName}</span>
							<small>{employee.employeeEmail}</small>
						</button>
					))}
				</div>
			)}

			{activeEmployee && (
				<div className="chat-contact-summary">
					<strong>{activeEmployee.employeeName}</strong>
					<span>{activeEmployee.employeeEmail}</span>
				</div>
			)}

			<div className="chat-box">
				{chatMessages.map((item) => (
					<div
						key={item.id}
						className={item.role === 'user' ? 'chat-bubble chat-bubble--user' : 'chat-bubble chat-bubble--vendor'}
					>
						<p>{item.text}</p>
						<span>{item.timestamp}</span>
					</div>
				))}
			</div>

			<form className="chat-form" onSubmit={handleSubmit}>
				<input
					value={message}
					onChange={(event) => setMessage(event.target.value)}
					placeholder={activeEmployee ? `Escribe a ${activeEmployee.employeeName}...` : 'Escribe tu mensaje...'}
				/>
				<button type="submit">Enviar</button>
			</form>
		</div>
	)
}

export default function Perfil({
	mode,
	usuario,
	orders,
	trackingOrderId,
	trackingEta,
	trackingSteps,
	vendorMessages,
	onSendVendorMessage,
	assignedEmployees,
	selectedEmployeeId,
	onSelectEmployee,
	onRequestCancelOrder,
	onGoVendorChat,
	onNavigateSection,
	onGoCatalog,
}: PerfilProps) {
	const resolvedAssignedEmployees = useMemo(() => {
		if (assignedEmployees?.length) {
			return assignedEmployees
		}

		return getAllRegionalEmployees().map((employee) => ({
			id: String(employee.id),
			employeeId: String(employee.id),
			employeeName: employee.name,
			employeeEmail: `${employee.name.toLowerCase().replace(/\s+/g, '.')}@kendall.com`,
			employeeRole: employee.role,
			messages: [],
		}))
	}, [assignedEmployees])
	return (
		<section className="client-section-panel">
			<div className="perfil-tabs" role="tablist" aria-label="Navegación de perfil">
				{profileTabs.map((tab) => (
					<button
						key={tab.key}
						type="button"
						className={mode === tab.key ? 'perfil-tab perfil-tab--active' : 'perfil-tab'}
						onClick={() => onNavigateSection(tab.key)}
						role="tab"
						aria-selected={mode === tab.key}
					>
						<i className={`bi ${tab.icon}`}></i>
						<span>{tab.label}</span>
					</button>
				))}
			</div>

			<div className="perfil-content">
				{mode === 'perfil' && <ProfileOverview usuario={usuario} />}
				{mode === 'historial' && <PurchaseHistory orders={orders} onRequestCancelOrder={onRequestCancelOrder} />}
				{mode === 'rastreo' && (
					<TrackingView
						orderId={trackingOrderId}
						eta={trackingEta}
						steps={trackingSteps}
						onOpenVendorChat={onGoVendorChat}
						onGoCatalog={onGoCatalog}
					/>
				)}
				{mode === 'chat-vendedor' && (
					<VendorChat
						messages={vendorMessages}
						onSend={onSendVendorMessage}
						assignedEmployees={resolvedAssignedEmployees}
						selectedEmployeeId={selectedEmployeeId}
						onSelectEmployee={onSelectEmployee}
					/>
				)}
			</div>

			<button type="button" className="perfil-back" onClick={onGoCatalog}>
				<i className="bi bi-arrow-left"></i>
				Volver al catálogo
			</button>
		</section>
	)
}
