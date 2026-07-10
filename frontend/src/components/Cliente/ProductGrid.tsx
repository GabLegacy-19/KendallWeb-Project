import type { Product } from '../../api/types'
import { useEffect, useMemo, useState } from 'react'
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
	return <i className="bi bi-heart" aria-hidden="true" />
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
				<div className="prating"><i className="bi bi-star-fill" aria-hidden="true" /> {product.rating} <span>({product.reviewCount})</span></div>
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
	const [currentPage, setCurrentPage] = useState(1)
	const itemsPerPage = 20
	const pageCount = Math.max(1, Math.ceil(products.length / itemsPerPage))
	const uniqueCategories = Array.from(new Set(categories))

	const currentProducts = useMemo(() => {
		const start = (currentPage - 1) * itemsPerPage
		return products.slice(start, start + itemsPerPage)
	}, [products, currentPage])

	useEffect(() => {
		if (currentPage > pageCount) {
			setCurrentPage(1)
		}
	}, [currentPage, pageCount])

	const visibleStart = products.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1
	const visibleEnd = Math.min(products.length, currentPage * itemsPerPage)

	return (
		<>
			<section className="client-hero">
				<div className="client-shell hero-grid">
					<div className="hero-copy">
						<p className="eyebrow">Todo lo que necesitas para el campo en un solo lugar</p>
						<h2>Equipamiento <span>profesional</span> para tu cosecha</h2>
						<p>Productos especializados en agroqua­micos, fertilizantes y proteccion fitosanitaria con entrega rapida y asesoria experta.</p>
						<div className="hero-actions">
							<button className="btn-primary" type="button">Ver Equipos</button>
							<button className="btn-secondary" type="button">Ver catalogo</button>
						</div>
					</div>
					<div className="hero-image" aria-hidden="true">
						<div className="hero-image-glow"></div>
						<img src="https://images.unsplash.com/photo-1769660957771-9e4fd5f43971?auto=format&fit=crop&w=900&q=80" alt="Oferta" />
						<div className="hero-arrow hero-arrow--prev" aria-hidden="true"><i className="bi bi-chevron-left" /></div>
						<div className="hero-arrow hero-arrow--next" aria-hidden="true"><i className="bi bi-chevron-right" /></div>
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
					{currentProducts.map((product) => (
						<ProductCard key={product.id} product={product} onAddToCart={onAddToCart} readOnly={readOnly} />
					))}
				</div>

				{pageCount > 1 && (
					<div className="products-pagination">
						<div className="pagination-summary">
							Mostrando {visibleStart}-{visibleEnd} de {products.length} productos
						</div>
						<div className="pagination-actions">
							<button
								type="button"
								className="pagination-button"
								onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
								disabled={currentPage === 1}
							>
								Anterior
							</button>
							<span>Página {currentPage} de {pageCount}</span>
							<button
								type="button"
								className="pagination-button"
								onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
								disabled={currentPage === pageCount}
							>
								Siguiente
							</button>
						</div>
					</div>
				)}
			</div>
			</main>
		</>
	)
}

