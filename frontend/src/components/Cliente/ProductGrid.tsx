import type { Product } from '../../api/types'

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

			<section className="client-hero">
				<div className="client-shell hero-grid">
					<div className="hero-copy">
						<div className="badge">Temporada de siembra</div>
						<h2>Fertilizantes con hasta 30% OFF</h2>
						<p>Solo por esta semana en Ancash, Norte Chico y La Libertad</p>
						<button className="btn-primary" type="button">Ver ofertas</button>
					</div>
					<div className="hero-image" aria-hidden>
						<img src="https://images.unsplash.com/photo-1769660957771-9e4fd5f43971?auto=format&fit=crop&w=800&q=60" alt="Oferta" />
					</div>
				</div>
			</section>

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

