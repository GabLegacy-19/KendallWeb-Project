import type { Pedido } from '../../api/types'
import { formatCurrency, statusLabel } from '../../api'
import './Cancelacion.css'

type CancelacionesSectionProps = {
	orders: Pedido[]
	onApproveCancel: (order: Pedido) => void
}

export default function CancelacionesSection({ orders, onApproveCancel }: CancelacionesSectionProps) {
	if (orders.length === 0) {
		return <p className="emp-empty">No hay pedidos en cancelacion.</p>
	}

	return (
		<div className="emp-cancel-list">
			{orders.map((order) => (
				<article key={order.id} className="emp-cancel-card">
					<div>
						<strong>{order.codigo || `#${order.id}`}</strong>
						<p>{order.cliente || `Cliente #${order.clienteId}`} - {formatCurrency(order.total)}</p>
						<span>{statusLabel[order.estado] || order.estado}</span>
					</div>
					{order.estado === 'SOLICITUD_CANCELACION' && (
						<button type="button" className="emp-action-button emp-action-button--danger" onClick={() => onApproveCancel(order)}>
							<i className="bi bi-check2-circle me-2" aria-hidden="true" />Aprobar cancelacion
						</button>
					)}
				</article>
			))}
		</div>
	)
}
