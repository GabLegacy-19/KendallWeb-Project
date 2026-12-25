import { useState } from 'react'
import './SeccionPago.css'
import type { CartItem, PurchaseReceipt } from '../../api/types'

type SeccionPagoProps = {
	items: CartItem[]
	onBack: () => void
	onConfirmPayment: (receipt: Omit<PurchaseReceipt, 'receiptId' | 'orderId' | 'purchaseDate'>) => void | Promise<void>
}

type PaymentStep = 'idle' | 'intent' | 'card' | 'auth' | 'complete'
type PaymentResult = 'success' | 'failure' | null

const paymentSteps: Array<{ key: PaymentStep; label: string }> = [
	{ key: 'intent', label: 'Creando intento de pago' },
	{ key: 'card', label: 'Validando tarjeta' },
	{ key: 'auth', label: 'Autorizando con Stripe' },
	{ key: 'complete', label: 'Pago aprobado' },
]

function wait(ms: number) {
	return new Promise((resolve) => {
		window.setTimeout(resolve, ms)
	})
}

function onlyDigits(value: string) {
	return value.replace(/\D/g, '')
}

function formatCardNumber(value: string) {
	return onlyDigits(value)
		.slice(0, 16)
		.replace(/(.{4})/g, '$1 ')
		.trim()
}

export default function SeccionPago({ items, onBack, onConfirmPayment }: SeccionPagoProps) {
	const [name, setName] = useState('Juan Delgado')
	const [email, setEmail] = useState('cliente@kendall.pe')
	const [address, setAddress] = useState('Av. Los Olivos 221, Huaraz')
	const [method, setMethod] = useState<'tarjeta' | 'transferencia' | 'contraentrega'>('tarjeta')
	const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242')
	const [cardExpiry, setCardExpiry] = useState('12/28')
	const [cardCvc, setCardCvc] = useState('123')
	const [country, setCountry] = useState('Peru')
	const [saveInfo, setSaveInfo] = useState(true)
	const [processing, setProcessing] = useState(false)
	const [paymentStep, setPaymentStep] = useState<PaymentStep>('idle')
	const [paymentError, setPaymentError] = useState<string | null>(null)
	const [paymentResult, setPaymentResult] = useState<PaymentResult>(null)
	const [pendingReceipt, setPendingReceipt] = useState<Omit<PurchaseReceipt, 'receiptId' | 'orderId' | 'purchaseDate'> | null>(null)

	const mainItem = items[0]
	const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0)
	const shipping = subtotal > 0 ? 12 : 0
	const total = subtotal + shipping
	const totalCharged = total

	function validateCard() {
		if (method !== 'tarjeta') {
			return null
		}

		if (onlyDigits(cardNumber).length < 16) {
			return 'Ingresa un numero de tarjeta valido.'
		}

		if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
			return 'Ingresa el vencimiento con formato MM/AA.'
		}

		if (onlyDigits(cardCvc).length < 3) {
			return 'Ingresa un CVC valido.'
		}

		return null
	}

	async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()
		const validationError = validateCard()
		if (validationError) {
			setPaymentError(validationError)
			return
		}

		setProcessing(true)
		setPaymentError(null)

		try {
			if (method === 'tarjeta') {
				setPaymentStep('intent')
				await wait(700)
				setPaymentStep('card')
				await wait(800)
				setPaymentStep('auth')
				await wait(900)
				if (onlyDigits(cardNumber).endsWith('0002') || onlyDigits(cardCvc) === '000') {
					setPaymentResult('failure')
					setPaymentError('La tarjeta fue rechazada por el procesador de pago.')
					return
				}
				setPaymentStep('complete')
				await wait(450)
			} else {
				setPaymentStep('complete')
				await wait(600)
			}

			setPendingReceipt({
				customerName: name,
				paymentMethod: method,
				total: totalCharged,
				items: items.map((item) => ({
					productId: item.product.id,
					productName: item.product.name,
					quantity: item.quantity,
					lineTotal: item.product.price * item.quantity,
				})),
			})
			setPaymentResult('success')
		} catch (err) {
			setPaymentResult('failure')
			setPaymentError(err instanceof Error ? err.message : 'No se pudo procesar el pago.')
		} finally {
			setProcessing(false)
			setPaymentStep('idle')
		}
	}

	async function handleResultAction() {
		if (paymentResult === 'success' && pendingReceipt) {
			await onConfirmPayment(pendingReceipt)
			return
		}

		setPaymentResult(null)
		setPaymentError(null)
	}

	if (paymentResult) {
		const isSuccess = paymentResult === 'success'

		return (
			<section className={isSuccess ? 'payment-result payment-result--success' : 'payment-result payment-result--failure'}>
				<div className="payment-result__pattern" aria-hidden="true" />
				<div className="payment-result__content">
					<div className="payment-result__icon"><i className={`bi ${isSuccess ? 'bi-check-lg' : 'bi-x-lg'}`} aria-hidden="true" /></div>
					<h2>{isSuccess ? '¡GRACIAS POR TU COMPRA!' : 'No se pudo procesar tu pago'}</h2>
					<p>{isSuccess ? 'Tu pago fue aprobado en modo prueba.' : paymentError || 'La operacion fue rechazada.'}</p>
					<button type="button" onClick={handleResultAction}>
						{isSuccess ? 'Ir al recibo' : 'Volver al pago'}
					</button>
				</div>
			</section>
		)
	}

	return (
		<section className="stripe-checkout">
			<div className="stripe-summary-panel">
				<div className="stripe-summary-top">
					<button type="button" className="stripe-back" onClick={onBack} disabled={processing}>
							<i className="bi bi-chevron-left" aria-hidden="true" />
						Volver
					</button>
					<div className="stripe-brand-lockup">
						<span className="stripe-merchant">Kendall Crop Chemical</span>
						<span className="stripe-test-badge">TEST MODE</span>
					</div>
				</div>

				<div className="stripe-summary-heading">
					<span>Pagar pedido Kendall</span>
					<strong>S/ {totalCharged.toFixed(2)}</strong>
					<p>{items.length} producto(s) seleccionados</p>
				</div>

				{mainItem && (
					<article className="stripe-product-preview">
						<img src={mainItem.product.image} alt={mainItem.product.name} />
						<div>
							<h3>{mainItem.product.name}</h3>
							<p>{mainItem.product.brand} - Cantidad: {mainItem.quantity}</p>
							<strong>S/ {(mainItem.product.price * mainItem.quantity).toFixed(2)}</strong>
						</div>
					</article>
				)}

				<div className="stripe-summary-lines">
					{items.map((item) => (
						<div key={item.product.id} className="resumen-row">
							<span>{item.product.name} x{item.quantity}</span>
							<strong>S/ {(item.product.price * item.quantity).toFixed(2)}</strong>
						</div>
					))}
					<div className="resumen-row"><span>Subtotal</span><strong>S/ {subtotal.toFixed(2)}</strong></div>
					<div className="resumen-row"><span>Envio</span><strong>S/ {shipping.toFixed(2)}</strong></div>
					<div className="resumen-row total"><span>Total</span><strong>S/ {totalCharged.toFixed(2)}</strong></div>
				</div>

				<div className="stripe-powered">
					<span>Powered by <strong>stripe</strong></span>
					<span>Terminos</span>
					<span>Privacidad</span>
				</div>
			</div>

			<form className="stripe-payment-panel" onSubmit={handleSubmit}>
				<label className="stripe-field">
					Email
					<input value={email} onChange={(event) => setEmail(event.target.value)} required disabled={processing} />
				</label>

				<div className="stripe-method-tabs" role="radiogroup" aria-label="Metodo de pago">
					<button type="button" className={method === 'tarjeta' ? 'stripe-method stripe-method--active' : 'stripe-method'} onClick={() => setMethod('tarjeta')} disabled={processing}>Tarjeta</button>
					<button type="button" className={method === 'transferencia' ? 'stripe-method stripe-method--active' : 'stripe-method'} onClick={() => setMethod('transferencia')} disabled={processing}>Transferencia</button>
					<button type="button" className={method === 'contraentrega' ? 'stripe-method stripe-method--active' : 'stripe-method'} onClick={() => setMethod('contraentrega')} disabled={processing}>Contraentrega</button>
				</div>

				{method === 'tarjeta' ? (
					<div className="stripe-card-block">
						<label className="stripe-field stripe-field--card">
							Card information
							<div className="stripe-card-input">
								<input
									inputMode="numeric"
									value={cardNumber}
									onChange={(event) => setCardNumber(formatCardNumber(event.target.value))}
									placeholder="1234 1234 1234 1234"
									required
									disabled={processing}
								/>
								<span className="card-brands">VISA MC AMEX</span>
							</div>
						</label>

						<div className="stripe-card-row">
							<input
								value={cardExpiry}
								onChange={(event) => setCardExpiry(event.target.value.slice(0, 5))}
								placeholder="MM / YY"
								required
								disabled={processing}
							/>
							<input
								inputMode="numeric"
								value={cardCvc}
								onChange={(event) => setCardCvc(onlyDigits(event.target.value).slice(0, 4))}
								placeholder="CVC"
								required
								disabled={processing}
							/>
						</div>
					</div>
				) : (
					<div className="stripe-alt-method">
						<strong>{method === 'transferencia' ? 'Transferencia bancaria' : 'Pago contraentrega'}</strong>
						<p>{method === 'transferencia'
							? 'Se generara el pedido y podras coordinar el comprobante con el vendedor.'
							: 'Pagaras cuando recibas el pedido. El vendedor confirmara la entrega.'}</p>
					</div>
				)}

				<label className="stripe-field">
					Name on card
					<input value={name} onChange={(event) => setName(event.target.value)} required disabled={processing} />
				</label>

				<label className="stripe-field">
					Direccion de entrega
					<input value={address} onChange={(event) => setAddress(event.target.value)} required disabled={processing} />
				</label>

				<label className="stripe-field">
					Country or region
					<select value={country} onChange={(event) => setCountry(event.target.value)} disabled={processing}>
						<option>Peru</option>
						<option>Argentina</option>
						<option>Chile</option>
						<option>Colombia</option>
					</select>
				</label>

				<label className="stripe-save-box">
					<input type="checkbox" checked={saveInfo} onChange={(event) => setSaveInfo(event.target.checked)} disabled={processing} />
					<span>
						<strong>Guardar mi informacion para checkout seguro</strong>
						<small>Paga mas rapido en Kendall y sitios de prueba.</small>
					</span>
				</label>

				{paymentError && <p className="payment-error">{paymentError}</p>}

				{processing && (
					<div className="payment-processing" role="status" aria-live="polite">
						<div className="payment-spinner" />
						<div>
							<strong>Procesando pago...</strong>
							<p>{paymentSteps.find((step) => step.key === paymentStep)?.label || 'Preparando pago'}</p>
						</div>
					</div>
				)}

				<button type="submit" className="stripe-submit" disabled={processing || items.length === 0}>
					{processing ? 'Procesando...' : method === 'tarjeta' ? `Pagar S/ ${totalCharged.toFixed(2)}` : 'Confirmar pedido'}
				</button>

				<p className="stripe-legal">
					Al confirmar, autorizas esta simulacion de pago. No se realiza ningun cobro real.
					Tarjeta aprobada: 4242 4242 4242 4242. Tarjeta rechazada: 4000 0000 0000 0002.
				</p>
			</form>
		</section>
	)
}

