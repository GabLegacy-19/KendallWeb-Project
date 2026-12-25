import type { Pedido, Producto } from './types'

export type MetricTone = 'green' | 'amber' | 'red'

export const statusLabel: Record<string, string> = {
	PENDIENTE: 'Pendiente',
	EN_PROCESO: 'En proceso',
	DESPACHADO: 'Despachado',
	EN_RUTA: 'En ruta',
	ENTREGADO: 'Entregado',
	SOLICITUD_CANCELACION: 'Solicitud de cancelacion',
	CANCELADO: 'Cancelado',
}

export const nextStatus: Record<string, { estado: string; label: string; descripcion: string }> = {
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

export function formatCurrency(value?: number) {
	return new Intl.NumberFormat('es-PE', {
		style: 'currency',
		currency: 'PEN',
		maximumFractionDigits: 2,
	}).format(value || 0)
}

export function formatDate(value?: string) {
	if (!value) {
		return 'Sin fecha'
	}

	return new Intl.DateTimeFormat('es-PE', {
		dateStyle: 'medium',
		timeStyle: 'short',
	}).format(new Date(value))
}

export function initials(value: string) {
	const fallback = value.trim() || 'Empleado'
	return fallback
		.split(' ')
		.slice(0, 2)
		.map((part) => part[0])
		.join('')
		.toUpperCase()
}

export function orderItemCount(order: Pedido) {
	return order.items?.reduce((total, item) => total + item.cantidad, 0) || 0
}

export function productName(item: { producto?: Producto | string; productoId: number }) {
	if (typeof item.producto === 'string') {
		return item.producto
	}

	return item.producto?.nombre || `Producto #${item.productoId}`
}

export function productInitials(value: string) {
	return value
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((part) => part[0])
		.join('')
		.toUpperCase()
}

export function stockPercent(stock: number, maxStock: number) {
	const ratio = maxStock > 0 ? Math.round((stock / maxStock) * 100) : 0
	return Math.max(8, Math.min(100, ratio))
}

export function mergeOrders(primary: Pedido[], secondary: Pedido[]) {
	const byId = new Map<number, Pedido>()
	secondary.forEach((pedido) => byId.set(pedido.id, pedido))
	primary.forEach((pedido) => byId.set(pedido.id, pedido))
	return Array.from(byId.values()).sort((a, b) => {
		const dateA = new Date(a.creadoEn || a.fechaCreacion || 0).getTime()
		const dateB = new Date(b.creadoEn || b.fechaCreacion || 0).getTime()
		return dateB - dateA
	})
}

export function isValidSale(order: Pedido) {
	return !['CANCELADO', 'SOLICITUD_CANCELACION'].includes(order.estado)
}
