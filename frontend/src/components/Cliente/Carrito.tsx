import './Carrito.css'
import type { CartItem } from '../../api/types'

type CarritoProps = {
  items: CartItem[]
  onChangeQty: (productId: string, nextQty: number) => void
  onRemove: (productId: string) => void
  onContinueShopping: () => void
  onCheckout: () => void
}

export default function Carrito({
  items,
  onChangeQty,
  onRemove,
  onContinueShopping,
  onCheckout,
}: CarritoProps) {
  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0)
  const shipping = subtotal > 0 ? 12 : 0
  const total = subtotal + shipping

  return (
    <section className="carrito-panel">
      <header className="carrito-topbar">
        <div>
          <span className="carrito-badge">Carrito</span>
          <h2>Resumen de tu compra</h2>
          <p>Revisa tus productos y ajusta cantidades antes de seguir con el pago.</p>
        </div>
        <div className="carrito-tag">{items.length} items</div>
      </header>

      <div className="alert alert-success carrito-tip d-flex align-items-start gap-3 mb-4">
        <div className="carrito-tip__icon d-flex align-items-center justify-content-center">
          <i className="bi bi-info-circle" aria-hidden="true" />
        </div>
        <div>
          <h5 className="mb-1">Revisa tu carrito antes de pagar</h5>
          <p className="mb-0">Asegúrate de que la cantidad y los productos sean correctos antes de continuar con la compra.</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="carrito-empty">
          <div className="carrito-empty__icon">
            <i className="bi bi-cart" aria-hidden="true" />
          </div>
          <h3>Tu carrito está vacío</h3>
          <p>Encuentra productos y agrégalos para continuar.</p>
          <button type="button" className="btn btn-primary carrito-button carrito-button--primary" onClick={onContinueShopping}>
            Seguir comprando
          </button>
        </div>
      ) : (
        <div className="carrito-grid">
          <div className="carrito-items">
            {items.map((item) => (
              <article key={item.product.id} className="carrito-item shadow-sm">
                <div className="carrito-item__media">
                  <img src={item.product.image} alt={item.product.name} />
                </div>
                <div className="carrito-item__details">
                  <h3>{item.product.name}</h3>
                  <p>{item.product.brand}</p>
                  <div className="carrito-item__meta">
                    <span className="badge badge--soft">{item.product.unit}</span>
                    <span className="badge badge--soft">{item.product.category}</span>
                  </div>
                </div>
                <div className="carrito-item__actions">
                  <div className="cantidad-control">
                    <button
                      type="button"
                      onClick={() => onChangeQty(item.product.id, Math.max(1, item.quantity - 1))}
                      disabled={item.quantity <= 1}
                      aria-label="Disminuir cantidad"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={item.quantity}
                      onChange={(event) => {
                        const inputValue = Number(event.target.value)
                        onChangeQty(item.product.id, Number.isInteger(inputValue) && inputValue >= 1 ? inputValue : 1)
                      }}
                      onKeyDown={(event) => {
                        if (['e', 'E', '+', '-', '.'].includes(event.key)) {
                          event.preventDefault()
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => onChangeQty(item.product.id, item.quantity + 1)}
                      aria-label="Aumentar cantidad"
                    >
                      +
                    </button>
                  </div>
                  <div className="carrito-item__actions-row">
                    <strong className="carrito-item__price">S/ {(item.product.price * item.quantity).toFixed(2)}</strong>
                    <button
                      type="button"
                      className="carrito-remove"
                      onClick={() => onRemove(item.product.id)}
                      aria-label="Eliminar producto"
                    >
                      <i className="bi bi-trash carrito-remove__icon" aria-hidden="true" />
                      Quitar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <aside className="carrito-summary shadow-sm">
            <div className="carrito-summary__block">
              <p className="mb-0">Subtotal</p>
              <strong>S/ {subtotal.toFixed(2)}</strong>
            </div>
            <div className="carrito-summary__block">
              <p className="mb-0">Envío</p>
              <strong>S/ {shipping.toFixed(2)}</strong>
            </div>
            <div className="carrito-summary__total">
              <p>Total a pagar</p>
              <strong>S/ {total.toFixed(2)}</strong>
            </div>
            <button type="button" className="btn btn-primary carrito-button carrito-button--primary" onClick={onCheckout}>
              Ir a pagar
            </button>
            <button type="button" className="btn btn-outline-secondary carrito-button carrito-button--secondary" onClick={onContinueShopping}>
              Seguir comprando
            </button>
            <div className="carrito-note carrito-note--secure d-flex align-items-center justify-content-center gap-2">
              <i className="bi bi-shield-lock carrito-security-icon" aria-hidden="true" />
              <span>Pago 100% seguro y cifrado</span>
            </div>
          </aside>
        </div>
      )}
    </section>
  )
}
