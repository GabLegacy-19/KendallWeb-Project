import { useEffect, useState } from 'react'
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

export default function Navbar({ cartCount, searchQuery, onSearchQueryChange, onNavigate, onGoHome, guestMode = false, hasReceipt = false, onLogout }: NavbarProps) {
	const [openMenu, setOpenMenu] = useState(false)
	const [pulseCart, setPulseCart] = useState(false)

	useEffect(() => {
		if (!cartCount) {
			return
		}

		setPulseCart(true)
		const timeout = window.setTimeout(() => setPulseCart(false), 480)
		return () => window.clearTimeout(timeout)
	}, [cartCount])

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
						<i className="bi bi-search" aria-hidden="true" />
						<input
							value={searchQuery}
							onChange={(event) => onSearchQueryChange(event.target.value)}
							placeholder="Buscar productos, marcas..."
						/>
					</label>
					<div className="nav-right">
						{!guestMode && (
							<>
								<button className="nav-ai" type="button" aria-label="Abrir asistente IA" onClick={() => onNavigate('chat-ia')}>
									<i className="bi bi-stars" aria-hidden="true" />
									<span>KENDAI</span>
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
								<button className="nav-icon-stack" type="button" onClick={() => setOpenMenu((value) => !value)} aria-label="Abrir opciones de cuenta">
									<span className="nav-icon-stack__icon"><i className="bi bi-person" aria-hidden="true" /></span>
									<span className="nav-icon-stack__label">Cuenta</span>
								</button>

								{openMenu && (
									<div className="profile-menu" role="menu" aria-label="Opciones de perfil">
										<button type="button" onClick={() => handleNavigate('perfil')}>Mi perfil</button>
										<button type="button" onClick={() => handleNavigate('historial')}>Historial de compra</button>
										<button type="button" onClick={() => handleNavigate('rastreo')}>Rastreo de pedido</button>
										<button type="button" onClick={() => handleNavigate('chat-vendedor')}>Chat con empleado</button>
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

						{!guestMode && (
							<button className={`nav-icon-stack nav-icon-stack--cart ${pulseCart ? 'nav-icon-stack--pulse' : ''}`} type="button" aria-label="Abrir carrito" onClick={() => onNavigate('carrito')}>
								<span className="nav-icon-stack__icon nav-icon-stack__icon--cart">
									<i className="bi bi-cart3" aria-hidden="true" />
									{cartCount > 0 && <span className="badge-dot badge-dot--green">{cartCount}</span>}
								</span>
								<span className="nav-icon-stack__label">Carrito</span>
							</button>
						)}
					</div>
				</div>
			</div>
		</header>
	)
}

