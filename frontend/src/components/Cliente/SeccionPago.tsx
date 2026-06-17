import { useState } from 'react'
import './SeccionPago.css'
import type { CartItem, PurchaseReceipt } from '../../api/types'

type SeccionPagoProps = {
	items: CartItem[]
	onBack: () => void
	onConfirmPayment: (receipt: Omit<PurchaseReceipt, 'receiptId' | 'orderId' | 'purchaseDate'>) => void
}

export default function SeccionPago({ items, onBack, onConfirmPayment }: SeccionPagoProps) {
	const [name, setName] = useState('Juan Delgado')
	const [address, setAddress] = useState('Av. Los Olivos 221, Huaraz')
	const [method, setMethod] = useState<'tarjeta' | 'transferencia' | 'contraentrega'>('tarjeta')

	const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0)
	const shipping = subtotal > 0 ? 12 : 0
	const total = subtotal + shipping

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()
		onConfirmPayment({
			customerName: name,
			paymentMethod: method,
			total,
			items: items.map((item) => ({
				productId: item.product.id,
				productName: item.product.name,
				quantity: item.quantity,
				lineTotal: item.product.price * item.quantity,
			})),
		})
	}

	return (
		<section className="client-section-panel">
			<header className="client-section-header">
				<h2>Seccion de pago</h2>
				<p>Completa tu informacion para finalizar la compra.</p>
			</header>

			<form className="pago-layout" onSubmit={handleSubmit}>
				<div className="pago-form-card">
					<label>
						Nombre completo
						<input value={name} onChange={(event) => setName(event.target.value)} required />
					</label>

					<label>
						Direccion de entrega
						<input value={address} onChange={(event) => setAddress(event.target.value)} required />
					</label>

					<fieldset>
						<legend>Metodo de pago</legend>
						<label><input type="radio" checked={method === 'tarjeta'} onChange={() => setMethod('tarjeta')} /> Tarjeta</label>
						<label><input type="radio" checked={method === 'transferencia'} onChange={() => setMethod('transferencia')} /> Transferencia</label>
						<label><input type="radio" checked={method === 'contraentrega'} onChange={() => setMethod('contraentrega')} /> Contraentrega</label>
					</fieldset>

					<div className="pago-actions">
						<button type="button" className="ghost" onClick={onBack}>Volver al carrito</button>
						<button type="submit">Confirmar pago</button>
					</div>
				</div>

				<aside className="pago-resumen">
					<h3>Resumen de compra</h3>
					{items.map((item) => (
						<div key={item.product.id} className="resumen-row">
							<span>{item.product.name} x{item.quantity}</span>
							<strong>S/ {(item.product.price * item.quantity).toFixed(2)}</strong>
						</div>
					))}
					<div className="resumen-row"><span>Subtotal</span><strong>S/ {subtotal.toFixed(2)}</strong></div>
					<div className="resumen-row"><span>Envio</span><strong>S/ {shipping.toFixed(2)}</strong></div>
					<div className="resumen-row total"><span>Total</span><strong>S/ {total.toFixed(2)}</strong></div>
				</aside>
			</form>
		</section>
	)
}

