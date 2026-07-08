import type { Product } from '../../api/types'
import './ProductGrid.css'

type ProductGridProps = {
	categories: string[]
	products: Product[]
	activeCategory: string
	onCategoryChange: (value: string) => void
	onAddToCart: (product: Product) => void
	readOnly?: boolean
}

function ProductCard({ product, onAddToCart, readOnly }: { product: Product; onAddToCart: (product: Product) => void; readOnly?: boolean }) {
	const hasDiscount = typeof product.discount === 'number'

	return (
		<div className="pcard">
			{hasDiscount && <div className="pcard__discount">-{product.discount}%</div>}
			<button className="pcard__favorite" type="button" aria-label={`Guardar ${product.name}`}>♡</button>
			<img src={product.image} alt={product.name} />
			<div className="pcard-body">
				<div className="pcat">{product.category.toUpperCase()}</div>
				<h4 className="pname">{product.name}</h4>
				<p className="pbrand">{product.brand}</p>
				<div className="prating">★ {product.rating} <span>({product.reviewCount})</span></div>
				<div className="pprice-row">
					<div className="pprice">S/ {product.price.toFixed(2)}</div>
					{hasDiscount && <div className="pprice-old">S/ {product.originalPrice?.toFixed(2)}</div>}
				</div>
				<div className="pmeta">
					<span>{product.unit}</span>
					<span className={product.lowStock ? 'pstock pstock--warn' : 'pstock'}>{product.lowStock ? 'Ultimas unidades' : 'En stock'}</span>
				</div>
				{!readOnly && (
					<button type="button" className="card-add" onClick={() => onAddToCart(product)}>
						Agregar al carrito
					</button>
				)}
			</div>
		</div>
	)
}

export default function ProductGrid({ categories, products, activeCategory, onCategoryChange, onAddToCart, readOnly }: ProductGridProps) {
	return (
		<>
			<section className="client-hero">
				<div className="client-shell hero-grid">
					<div className="hero-copy">
						<div className="badge">Oferta por tiempo limitado</div>
						<p className="eyebrow">Todo lo que necesitas para el campo en un solo lugar</p>
						<h2>Equipamiento <span>profesional</span> para tu cosecha</h2>
						<p>Productos especializados en agroquímicos, fertilizantes y protección fitosanitaria con entrega rápida y asesoría experta.</p>
						<div className="hero-actions">
							<button className="btn-primary" type="button">Ver Equipos</button>
							<button className="btn-secondary" type="button">Ver catálogo</button>
						</div>
						<div className="hero-tags">
							<span className="hero-tag">24h envío seguro</span>
							<span className="hero-tag">Precios especiales</span>
							<span className="hero-tag">Asesoría técnica</span>
						</div>
					</div>
					<div className="hero-image" aria-hidden="true">
						<div className="hero-image-glow"></div>
						<img src="https://images.unsplash.com/photo-1769660957771-9e4fd5f43971?auto=format&fit=crop&w=900&q=80" alt="Oferta" />
						<div className="hero-arrow hero-arrow--prev" aria-hidden="true">‹</div>
						<div className="hero-arrow hero-arrow--next" aria-hidden="true">›</div>
						<div className="hero-indicators" aria-hidden="true">
							<span className="hero-indicator hero-indicator--active"></span>
							<span className="hero-indicator"></span>
							<span className="hero-indicator"></span>
						</div>
					</div>
				</div>
			</section>

			<div className="category-bar-wrap">
				<div className="client-shell category-bar" role="tablist" aria-label="Categorias">
					{categories.map((category) => (
						<button
							key={category}
							type="button"
							className={category === activeCategory ? 'category-pill category-pill--active' : 'category-pill'}
							onClick={() => onCategoryChange(category)}
						>
							{category}
						</button>
					))}
				</div>
			</div>

			<main className="client-shell client-main">
				<aside className="client-filters">
					<div className="filters-head">
						<h3>Filtros</h3>
						<button type="button" className="filters-clear">Limpiar todo</button>
					</div>

					<div className="filter-group">
						<h4>Categoria</h4>
						{['Fungicidas', 'Herbicidas', 'Insecticidas', 'Fertilizantes', 'Foliares', 'Semillas'].map((option) => (
							<label key={option} className="filter-item"><input type="checkbox" /><span>{option}</span></label>
						))}
					</div>

					<div className="filter-group">
						<h4>Estado</h4>
						{['En stock', 'Ultimas unidades', 'Con oferta'].map((option) => (
							<label key={option} className="filter-item"><input type="checkbox" /><span>{option}</span></label>
						))}
					</div>
				</aside>

				<div className="client-products">
					<div className="products-top">
						<p className="muted">{products.length} productos encontrados</p>
						<div className="products-actions">
							<button className="sort-button" type="button">Ordenar por: Relevancia</button>
						</div>
					</div>

					<div className="products-grid">
						{products.map((product) => (
							<ProductCard key={product.id} product={product} onAddToCart={onAddToCart} readOnly={readOnly} />
						))}
					</div>
				</div>
			</main>
		</>
	)
}

