import './RastreoProducto.css'
import type { TrackingStep } from '../../api/types'

type RastreoProductoProps = {
	orderId: string
	eta: string
	steps: TrackingStep[]
	onBackToCatalog: () => void
	onOpenVendorChat: () => void
	hasVendorChat: boolean
}

export default function RastreoProducto({
	orderId,
	eta,
	steps,
	onBackToCatalog,
	onOpenVendorChat,
	hasVendorChat,
}: RastreoProductoProps) {
	return (
		<section className="client-section-panel">
			<header className="client-section-header">
				<h2>Rastreo de pedido</h2>
				<p>Pedido {orderId} · Entrega estimada: {eta}</p>
			</header>

			<div className="tracking-card">
				{steps.map((step, index) => (
					<article key={step.title} className={step.done ? 'tracking-step tracking-step--done' : 'tracking-step'}>
						<div className="tracking-dot" aria-hidden>{step.done ? <i className="bi bi-check-lg" aria-hidden="true" /> : index + 1}</div>
						<div>
							<h3>{step.title}</h3>
							<p>{step.description}</p>
						</div>
					</article>
				))}
			</div>

			<div className="tracking-actions">
			<button type="button" onClick={onOpenVendorChat} disabled={!hasVendorChat}>
				{hasVendorChat ? 'Hablar con vendedor' : 'Chat no disponible aún'}
			</button>
				<button type="button" className="ghost" onClick={onBackToCatalog}>Volver al catalogo</button>
			</div>
		</section>
	)
}

