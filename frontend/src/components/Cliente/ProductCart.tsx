import './ProductCart.css'
import type { CartItem } from '../../api/types'

type ProductCartProps = {
	items: CartItem[]
	onChangeQty: (productId: string, nextQty: number) => void
	onRemove: (productId: string) => void
	onContinueShopping: () => void
	onCheckout: () => void
}

export default function ProductCart({
	items,
	onChangeQty,
	onRemove,
	onContinueShopping,
	onCheckout,
}: ProductCartProps) {
	const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0)
	const shipping = subtotal > 0 ? 12 : 0
	const total = subtotal + shipping

	return (
		<section className="client-section-panel">
			<header className="client-section-header">
				<h2>Carrito de compras</h2>
				<p>Revisa tus productos antes de continuar al pago.</p>
			</header>

			{items.length === 0 ? (
				<div className="cart-empty">
					<h3>No tienes productos en el carrito</h3>
					<button type="button" onClick={onContinueShopping}>Ver catalogo</button>
				</div>
			) : (
				<div className="cart-layout">
					<div className="cart-items">
						{items.map((item) => (
							<article key={item.product.id} className="cart-item">
								<img src={item.product.image} alt={item.product.name} />
								<div className="cart-item__content">
									<h3>{item.product.name}</h3>
									<p>{item.product.brand} · {item.product.unit}</p>
									<strong>S/ {(item.product.price * item.quantity).toFixed(2)}</strong>
								</div>
								<div className="cart-item__actions">
									<label>
										Cantidad
										<input
											type="number"
											min={1}
											value={item.quantity}
											onChange={(event) => onChangeQty(item.product.id, Number(event.target.value))}
										/>
									</label>
									<button type="button" onClick={() => onRemove(item.product.id)}>Quitar</button>
								</div>
							</article>
						))}
					</div>

					<aside className="cart-summary">
						<h3>Resumen</h3>
						<div><span>Subtotal</span><strong>S/ {subtotal.toFixed(2)}</strong></div>
						<div><span>Envio</span><strong>S/ {shipping.toFixed(2)}</strong></div>
						<div className="total"><span>Total</span><strong>S/ {total.toFixed(2)}</strong></div>
						<button type="button" onClick={onCheckout}>Ir a pagar</button>
						<button type="button" className="ghost" onClick={onContinueShopping}>Seguir comprando</button>
					</aside>
				</div>
			)}
		</section>
	)
}

