import type { Pedido } from '../../api/types'
import { formatCurrency, formatDate, orderItemCount, productName, statusLabel } from '../../api'
import './Pedidos_dia.css'

type PedidosDiaProps = {
	orders: Pedido[]
	loading: boolean
	updatingOrderId: number | null
	onStatusChange: (order: Pedido) => void
	emptyMessage: string
}

export default function PedidosDiaSection({ orders, loading, updatingOrderId, onStatusChange, emptyMessage }: PedidosDiaProps) {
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
					const next = statusLabel[order.estado]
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
										onClick={() => onStatusChange(order)}
									>
										{updatingOrderId === order.id ? 'Actualizando...' : <><i className="bi bi-arrow-repeat me-2" aria-hidden="true" />Cambiar estado</>}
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
