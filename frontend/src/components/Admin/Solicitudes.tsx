import { useState } from 'react'
import './Solicitudes.css'
import { formatDate, getApprovedRequests, getPendingRequests, registrationRequests, type RegistrationRequest } from './adminData'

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

const badgeClassMap: Record<RegistrationRequest['status'], string> = {
	Pendiente: 'admin-requests__badge--pending',
	Aprobada: 'admin-requests__badge--approved',
	Rechazada: 'admin-requests__badge--rejected',
}

export default function Solicitudes() {
	const [requests, setRequests] = useState(registrationRequests)

	const pendingRequests = getPendingRequests().length
	const approvedRequests = getApprovedRequests().length
	const rejectedRequests = requests.filter((request) => request.status === 'Rechazada').length

	const handleDecision = (id: number, status: RegistrationRequest['status']) => {
		setRequests((current) =>
			current.map((request) => (request.id === id ? { ...request, status } : request)),
		)
	}

	return (
		<section className="admin-requests">
			<header className="admin-requests__hero">
				<div>
					<p className="admin-requests__eyebrow">Ingreso de personal</p>
					<h1>Solicitudes de registro</h1>
					<p>
						Peticiones de nuevos empleados que esperan aprobación del admin para entrar al sistema.
					</p>
				</div>
				<div className="admin-requests__hero-card">
					<ClockIcon />
					<div>
						<strong>{pendingRequests}</strong>
						<span>pendientes de revisión</span>
					</div>
				</div>
			</header>

			<div className="admin-requests__summary">
				<article>
					<span>Pendientes</span>
					<strong>{pendingRequests}</strong>
				</article>
				<article>
					<span>Aprobadas</span>
					<strong>{approvedRequests}</strong>
				</article>
				<article>
					<span>Rechazadas</span>
					<strong>{rejectedRequests}</strong>
				</article>
			</div>

			<div className="admin-requests__list">
				{requests.map((request) => (
					<article key={request.id} className="admin-requests__card">
						<div className="admin-requests__card-top">
							<div>
								<p className="admin-requests__category">{request.modality}</p>
								<h2>{request.name}</h2>
								<span>
									{request.role} · {request.branch}
								</span>
							</div>
							<span className={`admin-requests__badge ${badgeClassMap[request.status]}`}>
								{request.status}
							</span>
						</div>

						<div className="admin-requests__meta">
							<div>
								<span>Correo</span>
								<strong>{request.email}</strong>
							</div>
							<div>
								<span>Teléfono</span>
								<strong>{request.phone}</strong>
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
								className="admin-requests__action admin-requests__action--approve"
								onClick={() => handleDecision(request.id, 'Aprobada')}
								disabled={request.status !== 'Pendiente'}
							>
								<CheckIcon />
								Aprobar
							</button>
							<button
								type="button"
								className="admin-requests__action admin-requests__action--reject"
								onClick={() => handleDecision(request.id, 'Rechazada')}
								disabled={request.status !== 'Pendiente'}
							>
								<XIcon />
								Rechazar
							</button>
						</div>
					</article>
				))}
			</div>
		</section>
	)
}
