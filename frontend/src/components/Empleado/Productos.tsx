import type { Producto } from '../../api/types'
import { formatCurrency, productInitials, stockPercent } from '../../api'
import './Productos.css'

type ProductosSectionProps = {
	products: Producto[]
	loading: boolean
	maxStock: number
}

export default function ProductosSection({ products, loading, maxStock }: ProductosSectionProps) {
	if (loading) {
		return <p className="emp-empty">Cargando productos...</p>
	}

	return (
		<div className="emp-product-grid">
			{products.map((product) => (
				<article
					key={product.id}
					className={product.bajoStock || product.stock <= 10 ? 'emp-product-card emp-product-card--warn' : 'emp-product-card emp-product-card--available'}
				>
					<div className="emp-product-card__top">
						<span className="emp-product-card__avatar">{productInitials(product.nombre)}</span>
						<span className={product.bajoStock || product.stock <= 10 ? 'emp-product-pill emp-product-pill--warn' : 'emp-product-pill emp-product-pill--ok'}>
							<i className={product.bajoStock || product.stock <= 10 ? 'bi bi-exclamation-triangle-fill me-1' : 'bi bi-check-circle-fill me-1'} aria-hidden="true" />
							{product.bajoStock || product.stock <= 10 ? 'Bajo stock' : 'Disponible'}
						</span>
					</div>
					<h4>{product.nombre}</h4>
					<p>{product.marca || 'Sin marca'}</p>
					<strong className="emp-product-card__price">{formatCurrency(product.precio)}</strong>
					<div className="emp-product-card__stock-row">
						<span>{product.stock} en stock</span>
						<span>{stockPercent(product.stock || 0, maxStock)}%</span>
					</div>
					<div className="emp-product-card__progress" aria-hidden="true">
						<span style={{ width: `${stockPercent(product.stock || 0, maxStock)}%` }} />
					</div>
				</article>
			))}
		</div>
	)
}
