import { useState } from 'react'
import type { ClientSection } from '../../api/types'

import './Navbar.css'

type NavbarProps = {
	cartCount: number
	searchQuery: string
	onSearchQueryChange: (value: string) => void
	onNavigate: (section: ClientSection) => void
	onGoHome: () => void
	guestMode?: boolean
	hasReceipt?: boolean
	onLogout?: () => void
}

function ChevronIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	)
}

function SearchIcon() {
	return (
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zm-5.242 1.656a5 5 0 1 1 0-10 5 5 0 0 1 0 10z" fill="currentColor" />
		</svg>
	)
}

function CartIcon() {
	return (
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L3.89 7H14.5a.5.5 0 0 1 .49.598l-1.5 6A.5.5 0 0 1 13 14H4a.5.5 0 0 1-.491-.408L1.01 2H.5a.5.5 0 0 1-.5-.5zM4.415 8l1.2 4.8H13l1.2-4.8H4.415z" fill="currentColor" />
			<circle cx="6.5" cy="13.5" r="1" fill="currentColor" />
			<circle cx="12.5" cy="13.5" r="1" fill="currentColor" />
		</svg>
	)
}

function AiIcon() {
	return (
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<path d="M4.5 1.75a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 .75.75V3h1V1.75a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 .75.75V3h.75a.75.75 0 0 1 .53 1.28L9.5 5.5l1.53 1.22a.75.75 0 0 1-.53 1.28H7.5v1.25a.75.75 0 0 1-1.5 0V6.78L4.97 5.5A.75.75 0 0 1 4.44 4.22L5.97 3H5V1.75z" fill="currentColor" />
		</svg>
	)
}

export default function Navbar({ cartCount, searchQuery, onSearchQueryChange, onNavigate, onGoHome, guestMode = false, hasReceipt = false, onLogout }: NavbarProps) {
	const [openMenu, setOpenMenu] = useState(false)

	function handleNavigate(section: ClientSection) {
		onNavigate(section)
		setOpenMenu(false)
	}

	return (
		<header className="client-nav">
			<div className="client-shell client-nav__inner">
				<button type="button" className="kw-logo kw-logo--button" onClick={onGoHome} aria-label="Volver al inicio">
					<div className="kw-name">kendall</div>
					<div className="kw-sub">CROP CHEMICAL</div>
				</button>

				<div className="nav-actions">
					<label className="nav-search" aria-label="Buscar productos">
						<SearchIcon />
						<input
							value={searchQuery}
							onChange={(event) => onSearchQueryChange(event.target.value)}
							placeholder="Buscar productos, marcas, cultivos..."
						/>
					</label>
					<div className="nav-right">
						<button className="nav-chip region-button" type="button">
							Áncash <ChevronIcon />
						</button>

						{!guestMode && (
							<>
								<button className="icon-button" type="button" aria-label="Abrir carrito" onClick={() => onNavigate('carrito')}>
									<CartIcon />
									{cartCount > 0 && <span className="badge-dot badge-dot--green">{cartCount}</span>}
								</button>
								<button className="nav-ai" type="button" aria-label="Abrir asistente IA" onClick={() => onNavigate('chat-ia')}>
									<AiIcon />
									<span>Asistente IA</span>
								</button>
								{hasReceipt && (
									<button className="nav-chip receipt-chip" type="button" onClick={() => handleNavigate('recibo')}>
										Recibo reciente
									</button>
								)}
							</>
						)}

						{!guestMode && (
							<div className="profile-menu-wrap">
								<button className="avatar" type="button" onClick={() => setOpenMenu((value) => !value)}>JD</button>

								{openMenu && (
									<div className="profile-menu" role="menu" aria-label="Opciones de perfil">
										<button type="button" onClick={() => handleNavigate('perfil')}>Mi perfil</button>
										<button type="button" onClick={() => handleNavigate('mis-productos')}>Mis productos</button>
										<button type="button" onClick={() => handleNavigate('historial')}>Historial de compra</button>
										<button type="button" onClick={() => handleNavigate('rastreo')}>Rastreo de pedido</button>
										<button type="button" onClick={() => handleNavigate('chat-vendedor')}>Chat con vendedor</button>
										<button
											type="button"
											onClick={() => {
												setOpenMenu(false)
												onLogout?.()
											}}
										>
											Cerrar sesión
										</button>
									</div>
								)}
							</div>
						)}
					</div>
				</div>
			</div>
		</header>
	)
}

