import { useState } from 'react'
import RastreoProducto from './RastreoProducto'
import './Perfil.css'
import type { ChatMessage, ClientSection, OrderHistoryItem, Product, TrackingStep } from '../../api/types'

	type PerfilProps = {
		mode: Extract<ClientSection, 'perfil' | 'mis-productos' | 'historial' | 'chat-vendedor' | 'rastreo'>
		usuario: {
			id: number
			nombres: string
			apellidos: string
			email: string
			telefono?: string
			direccion?: string
			zonaId?: number
		} | null
	products: Product[]
	orders: OrderHistoryItem[]
	trackingOrderId: string
	trackingEta: string
	trackingSteps: TrackingStep[]
	vendorMessages: ChatMessage[]
	onSendVendorMessage: (text: string) => void
	onGoVendorChat: () => void
	onNavigateSection: (section: ClientSection) => void
	onGoCatalog: () => void
}

const profileTabs: Array<{ key: PerfilProps['mode']; label: string }> = [
	{ key: 'perfil', label: 'Mi perfil' },
	{ key: 'mis-productos', label: 'Mis productos' },
	{ key: 'historial', label: 'Historial' },
	{ key: 'rastreo', label: 'Rastreo' },
	{ key: 'chat-vendedor', label: 'Chat vendedor' },
]

function ProfileOverview({ usuario }: { usuario: { nombres: string; apellidos: string; email: string; telefono?: string; direccion?: string; zonaId?: number } | null }) {
	if (!usuario) {
		return (
			<div className="perfil-card">
				<h3>Mi perfil</h3>
				<p>No hay usuario autenticado.</p>
			</div>
		)
	}
	function getZonaNombre(zonaId?: number) {
		switch (zonaId) {
			case 1:
				return 'Norte chico'
			case 2:
				return 'La libertad'
			case 3:
				return 'Ancash'
			default:
				return 'Zona no registrada'
		}
	}

	return (
		<div className="perfil-card">
			<h3>Mi perfil</h3>
			<p><strong>Nombre:</strong> {usuario.nombres} {usuario.apellidos}</p>
			<p><strong>Email:</strong> {usuario.email}</p>
			<p><strong>Teléfono:</strong> {usuario.telefono || 'No especificado'}</p>
			<p><strong>Zona:</strong> {getZonaNombre(usuario.zonaId)}</p>
			<p><strong>Dirección:</strong> {usuario.direccion || 'No especificada'}</p>

			<div className="perfil-stats">
				<div className="perfil-stat">
					<span>Compras pagadas</span>
					<strong>14</strong>
				</div>
				<div className="perfil-stat">
					<span>Compras canceladas</span>
					<strong>3</strong>
				</div>
			</div>

			<div className="perfil-mini-chart" aria-label="Resumen de compras">
				<div>
					<span className="chart-label">Pagadas</span>
					<div className="chart-bar chart-bar--paid" style={{ height: '76%' }} />
				</div>
				<div>
					<span className="chart-label">Canceladas</span>
					<div className="chart-bar chart-bar--canceled" style={{ height: '22%' }} />
				</div>
			</div>
		</div>
	)
}

function MyProducts({ products }: { products: Product[] }) {
	return (
		<div className="perfil-card">
			<h3>Mis productos</h3>
			<div className="perfil-list">
				{products.slice(0, 4).map((product) => (
					<article key={product.id} className="perfil-product-row">
						<img src={product.image} alt={product.name} />
						<div>
							<h4>{product.name}</h4>
							<p>{product.brand} · {product.unit}</p>
						</div>
					</article>
				))}
			</div>
		</div>
	)
}

function PurchaseHistory({ orders }: { orders: OrderHistoryItem[] }) {
	return (
		<div className="perfil-card">
			<h3>Historial de compra</h3>
			<table className="perfil-table">
				<thead>
					<tr>
						<th>Orden</th>
						<th>Fecha</th>
						<th>Estado</th>
						<th>Total</th>
					</tr>
				</thead>
				<tbody>
					{orders.map((order) => (
						<tr key={order.id}>
							<td>{order.id}</td>
							<td>{order.date}</td>
							<td>{order.status}</td>
							<td>S/ {order.total.toFixed(2)}</td>
						</tr>
					))}
				</tbody>
			</table>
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

function VendorChat({ messages, onSend }: { messages: ChatMessage[]; onSend: (text: string) => void }) {
	const [message, setMessage] = useState('')

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (!message.trim()) {
			return
		}
		onSend(message.trim())
		setMessage('')
	}

	return (
		<div className="perfil-card">
			<h3>Chat con vendedor</h3>
			<div className="chat-box">
				{messages.map((item) => (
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
					placeholder="Escribe tu mensaje para el vendedor..."
				/>
				<button type="submit">Enviar</button>
			</form>
		</div>
	)
}

export default function Perfil({
	mode,
	usuario,
	products,
	orders,
	trackingOrderId,
	trackingEta,
	trackingSteps,
	vendorMessages,
	onSendVendorMessage,
	onGoVendorChat,
	onNavigateSection,
	onGoCatalog,
}: PerfilProps) {
	return (
		<section className="client-section-panel">
			<header className="client-section-header">
				<h2>Panel de usuario</h2>
				<p>Gestiona tu perfil, productos, historial, rastreo y conversaciones.</p>
			</header>

			<div className="perfil-tabs" role="tablist" aria-label="Navegación de perfil">
				{profileTabs.map((tab) => (
					<button
						key={tab.key}
						type="button"
						className={mode === tab.key ? 'perfil-tab perfil-tab--active' : 'perfil-tab'}
						onClick={() => onNavigateSection(tab.key)}
					>
						{tab.label}
					</button>
				))}
			</div>

			{mode === 'perfil' && <ProfileOverview usuario={usuario} />}
			{mode === 'mis-productos' && <MyProducts products={products} />}
			{mode === 'historial' && <PurchaseHistory orders={orders} />}
			{mode === 'rastreo' && (
				<TrackingView
					orderId={trackingOrderId}
					eta={trackingEta}
					steps={trackingSteps}
					onOpenVendorChat={onGoVendorChat}
					onGoCatalog={onGoCatalog}
				/>
			)}
			{mode === 'chat-vendedor' && <VendorChat messages={vendorMessages} onSend={onSendVendorMessage} />}

			{mode === 'chat-vendedor' && (
				<button type="button" className="perfil-secondary" onClick={onGoVendorChat}>
					Ir al chat del vendedor
				</button>
			)}
			<button type="button" className="perfil-back" onClick={onGoCatalog}>Volver al catalogo</button>
		</section>
	)
}
