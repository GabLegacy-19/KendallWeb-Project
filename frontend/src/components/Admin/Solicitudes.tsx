import { useState } from 'react'
import './Solicitudes.css'
import {
	formatDate,
	inventoryItems,
	supplierRequests,
	type SupplierReplenishmentRequest,
} from './adminData'

function CheckIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<polyline points="20 6 9 17 4 12" />
		</svg>
	)
}

function XIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<line x1="18" y1="6" x2="6" y2="18" />
			<line x1="6" y1="6" x2="18" y2="18" />
		</svg>
	)
}

function ClockIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<circle cx="12" cy="12" r="10" />
			<polyline points="12 6 12 12 16 14" />
		</svg>
	)
}

function supplierNameForCategory(category: string) {
	switch (category) {
		case 'Fungicidas':
			return 'Syngenta Perú'
		case 'Herbicidas':
			return 'Bayer'
		case 'Insecticidas':
			return 'Syngenta Perú'
		case 'Foliares':
			return 'Stoller Andina'
		case 'Semillas':
			return 'Semillas Andinas'
		case 'Equipos y herramientas':
			return 'AgroTech Perú'
		default:
			return 'Proveedor general'
	}
}

export default function Solicitudes() {
	const [requests, setRequests] = useState(supplierRequests)
	const [productName, setProductName] = useState(inventoryItems.find((item) => item.total <= item.minimum)?.name ?? inventoryItems[0]?.name ?? '')
	const [requestedQty, setRequestedQty] = useState(24)
	const [notes, setNotes] = useState('')

	const pendingRequests = requests.filter((request) => request.status === 'Pendiente').length
	const sentRequests = requests.filter((request) => request.status === 'Enviado').length
	const confirmedRequests = requests.filter((request) => request.status === 'Confirmado').length
	const receivedRequests = requests.filter((request) => request.status === 'Recibido').length

	const handleDecision = (id: number, status: SupplierReplenishmentRequest['status']) => {
		setRequests((current) =>
			current.map((request) => (request.id === id ? { ...request, status } : request)),
		)
	}

	const handleCreateRequest = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const selectedProduct = inventoryItems.find((item) => item.name === productName)
		if (!selectedProduct || requestedQty < 1) {
			return
		}

		setRequests((current) => [
			{
				id: current.length + 1,
				productName: selectedProduct.name,
				category: selectedProduct.category,
				supplier: supplierNameForCategory(selectedProduct.category),
				requestedQty,
				currentStock: selectedProduct.total,
				minimumStock: selectedProduct.minimum,
				requestedAt: new Date().toISOString().slice(0, 10),
				status: 'Pendiente',
				notes: notes.trim() || 'Solicitud creada manualmente por el administrador.',
			},
			...current,
		])
		setNotes('')
	}

	return (
		<section className="admin-requests">
			<header className="admin-requests__hero">
				<div>
					<p className="admin-requests__eyebrow">Reposición de almacén</p>
					<h1>Solicitud de reabastecimiento al proveedor</h1>
					<p>
						Genera y controla solicitudes para reponer fertilizantes, fungicidas, semillas y equipos cuando el stock está bajo.
					</p>
				</div>
				<div className="admin-requests__hero-card">
					<ClockIcon />
					<div>
						<strong>{pendingRequests}</strong>
						<span>pendientes de envío</span>
					</div>
				</div>
			</header>

			<form className="admin-requests__form" onSubmit={handleCreateRequest}>
				<div className="admin-requests__form-grid">
					<label>
						Producto
						<select value={productName} onChange={(event) => setProductName(event.target.value)}>
							{inventoryItems.map((item) => (
								<option key={item.id} value={item.name}>{item.name}</option>
							))}
						</select>
					</label>
					<label>
						Cantidad solicitada
						<input type="number" min="1" value={requestedQty} onChange={(event) => setRequestedQty(Number(event.target.value))} />
					</label>
					<label className="admin-requests__form-wide">
						Notas
						<input value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Motivo de reposición o prioridad de despacho" />
					</label>
				</div>
				<div className="admin-requests__form-footer">
					<button type="submit">Crear solicitud al proveedor</button>
				</div>
			</form>

			<div className="admin-requests__summary">
				<article>
					<span>Pendientes</span>
					<strong>{pendingRequests}</strong>
				</article>
				<article>
					<span>Enviadas</span>
					<strong>{sentRequests}</strong>
				</article>
				<article>
					<span>Confirmadas</span>
					<strong>{confirmedRequests}</strong>
				</article>
				<article>
					<span>Recibidas</span>
					<strong>{receivedRequests}</strong>
				</article>
			</div>

			<div className="admin-requests__list">
				{requests.map((request) => (
					<article key={request.id} className="admin-requests__card">
						<div className="admin-requests__card-top">
							<div>
								<p className="admin-requests__category">{request.category}</p>
								<h2>{request.productName}</h2>
								<span>
									{request.supplier} · {request.requestedQty} unidades solicitadas
								</span>
							</div>
							<span className={`admin-requests__badge admin-requests__badge--${request.status.toLowerCase()}`}>
								{request.status}
							</span>
						</div>

						<div className="admin-requests__meta">
							<div>
								<span>Stock actual</span>
								<strong>{request.currentStock}</strong>
							</div>
							<div>
								<span>Mínimo de almacén</span>
								<strong>{request.minimumStock}</strong>
							</div>
							<div>
								<span>Fecha de solicitud</span>
								<strong>{formatDate(request.requestedAt)}</strong>
							</div>
						</div>

						<p className="admin-requests__notes">{request.notes}</p>

						<div className="admin-requests__actions">
							<button
								type="button"
								className="admin-requests__action admin-requests__action--send"
								onClick={() => handleDecision(request.id, 'Enviado')}
								disabled={request.status !== 'Pendiente'}
							>
								<CheckIcon />
								Enviar al proveedor
							</button>
							<button
								type="button"
								className="admin-requests__action admin-requests__action--receive"
								onClick={() => handleDecision(request.id, 'Recibido')}
								disabled={request.status !== 'Enviado' && request.status !== 'Confirmado'}
							>
								<XIcon />
								Marcar recibido
							</button>
						</div>
					</article>
				))}
			</div>
		</section>
	)
}
