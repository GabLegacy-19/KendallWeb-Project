import { useState } from 'react'
import type { ClientSection } from '../../api/types'

import './Navbar.css'

type NavbarProps = {
	cartCount: number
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
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
			<path d="m20 20-3.2-3.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
		</svg>
	)
}

export default function Navbar({ cartCount, onNavigate, onGoHome, guestMode = false, hasReceipt = false, onLogout }: NavbarProps) {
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
						<input placeholder="Buscar productos, marcas, cultivos..." />
					</label>

					<div className="nav-buttons">
						<button className="nav-chip" type="button">Áncash <ChevronIcon /></button>
						{!guestMode && (
							<>
								<button className="icon-button" type="button" onClick={() => onNavigate('carrito')}>🛒
									{cartCount > 0 && <span className="badge-dot badge-dot--green">{cartCount}</span>}
								</button>
								<button className="nav-ai" type="button" onClick={() => onNavigate('chat-ia')}>
									<span>Asistente IA</span>
								</button>
								{hasReceipt && (
									<button className="nav-chip" type="button" onClick={() => handleNavigate('recibo')}>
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

