import type { Product } from '../../api/types'
import './ProductGrid.css'

type ProductGridProps = {
	categories: string[]
	products: Product[]
	activeCategory: string
	activeFilters: string[]
	onCategoryChange: (value: string) => void
	onToggleFilter: (value: string) => void
	onClearFilters: () => void
	onAddToCart: (product: Product) => void
	readOnly?: boolean
}

function FavoriteIcon() {
	return (
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<path d="M8 2.748-.717-.737C5.6-.281 7.514 1.14 8 2.912c.486-1.772 2.4-3.193 4.717-1.901C14.422 1.585 15.64 4.051 8 15 8 15 1.578 4.8 8 2.748z" fill="currentColor" />
		</svg>
	)
}

function ProductCard({ product, onAddToCart, readOnly }: { product: Product; onAddToCart: (product: Product) => void; readOnly?: boolean }) {
	const hasDiscount = typeof product.discount === 'number'

	return (
		<div className="pcard">
			{hasDiscount && <div className="pcard__discount">-{product.discount}%</div>}
			<button className="pcard__favorite" type="button" aria-label={`Guardar ${product.name}`}>
				<FavoriteIcon />
			</button>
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

function FilterIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
			<path d="M10.5 3A6.5 6.5 0 0 1 17 9.5c0 1.5-.53 2.86-1.4 3.92L21 19.84 19.6 21.26l-5.2-5.2A6.472 6.472 0 0 1 10.5 16 6.5 6.5 0 0 1 4 9.5 6.5 6.5 0 0 1 10.5 3zm0 2a4.5 4.5 0 0 0-4.5 4.5 4.5 4.5 0 0 0 4.5 4.5 4.5 4.5 0 0 0 4.5-4.5A4.5 4.5 0 0 0 10.5 5z" fill="currentColor" />
		</svg>
	)
}

export default function ProductGrid({ categories, products, activeCategory, activeFilters, onCategoryChange, onToggleFilter, onClearFilters, onAddToCart, readOnly }: ProductGridProps) {
	const uniqueCategories = Array.from(new Set(categories))

	return (
		<>
			<section className="client-hero">
				<div className="client-shell hero-grid">
					<div className="hero-copy">
						<p className="eyebrow">Todo lo que necesitas para el campo en un solo lugar</p>
						<h2>Equipamiento <span>profesional</span> para tu cosecha</h2>
						<p>Productos especializados en agroquímicos, fertilizantes y protección fitosanitaria con entrega rápida y asesoría experta.</p>
						<div className="hero-actions">
							<button className="btn-primary" type="button">Ver Equipos</button>
							<button className="btn-secondary" type="button">Ver catálogo</button>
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


			<main className="client-shell client-main">
				<aside className="client-filters">
					<div className="filters-head">
						<h3>Filtros</h3>
						<button type="button" className="filters-clear" onClick={onClearFilters}>Limpiar todo</button>
					</div>

					<div className="filter-group">
						<h4>Categoria</h4>
						<div className="category-pill-wrap">
							{uniqueCategories.map((category) => (
								<button
									key={category}
									type="button"
									className={`category-pill ${activeCategory === category ? 'category-pill--active' : ''}`}
									onClick={() => onCategoryChange(category)}
								>
									{category}
								</button>
							))}
						</div>
					</div>
					<div className="filter-group">
						<h4>Estado</h4>
						{['En stock', 'Ultimas unidades', 'Con oferta'].map((option) => {
							const isChecked = activeFilters.includes(option)
							return (
								<label key={option} className={`filter-item ${isChecked ? 'filter-item--active' : ''}`}>
									<span className="filter-item-icon" aria-hidden="true"><FilterIcon /></span>
									<span>{option}</span>
									<input
										type="checkbox"
										checked={isChecked}
										onChange={() => onToggleFilter(option)}
									/>
								</label>
							)
						})}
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

