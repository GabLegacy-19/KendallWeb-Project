import type { Producto } from '../../api/types'
import { productInitials, stockPercent } from '../../api'
import './Reposicion.css'

type ReposicionSectionProps = {
	products: Producto[]
	maxStock: number
}

export default function ReposicionSection({ products, maxStock }: ReposicionSectionProps) {
	if (products.length === 0) {
		return <p className="emp-empty">No hay productos con alerta de stock.</p>
	}

	return (
		<div className="emp-repo-grid">
			{products.map((product) => (
				<article key={product.id} className="emp-repo-card">
					<div className="emp-repo-card__accent" aria-hidden="true" />
					<div className="emp-repo-card__top">
						<span className={product.stock <= 0 ? 'emp-product-pill emp-product-pill--warn' : 'emp-product-pill emp-product-pill--ok'}>
							{product.stock <= 0 ? 'Sin stock' : 'Bajo stock'}
						</span>
						<span className="emp-repo-card__code">{productInitials(product.nombre)}</span>
					</div>
					<h4>{product.nombre}</h4>
					<p>Stock actual: {product.stock}</p>
					<div className="emp-repo-card__stock-row">
						<span>Necesita reposición prioritaria</span>
						<span>{stockPercent(product.stock || 0, maxStock)}%</span>
					</div>
					<div className="emp-repo-card__progress" aria-hidden="true">
						<span style={{ width: `${stockPercent(product.stock || 0, maxStock)}%` }} />
					</div>
					<a href="#" onClick={(event) => event.preventDefault()}>
						<i className="bi bi-arrow-right-circle-fill me-2" aria-hidden="true" />Coordinar reposicion con admin
					</a>
				</article>
			))}
		</div>
	)
}
