import type { FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { AuthService } from '../api'
import './Login.css'

const heroImages = [
	new URL('../img/planta1.jpg', import.meta.url).href,
	new URL('../img/planta2.jpg', import.meta.url).href,
	new URL('../img/planta3.jpg', import.meta.url).href,
	new URL('../img/planta4.jpg', import.meta.url).href,
]

type LoginProps = {
	onEnter?: (role: 'cliente' | 'empleado' | 'invitado' | 'admin') => void
}

type Particle = {
	id: number
	left: string
	top: string
	size: number
	opacity: number
	duration: string
	delay: string
	driftX: string
	driftY: string
}

function EyeIcon({ hidden }: { hidden?: boolean }) {
	return hidden ? (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M3.98 8.223A10.94 10.94 0 0 0 1.5 12c1.86 4.75 6.36 8 10.5 8 1.5 0 2.95-.32 4.31-.9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M10.73 10.73a2.25 2.25 0 0 0 3.18 3.18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
			<path d="m3 3 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<path d="M9.88 5.1A10.5 10.5 0 0 1 12 4c4.14 0 8.64 3.25 10.5 8a15.45 15.45 0 0 1-3.33 4.69" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	) : (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M2.5 12s3.75-7 9.5-7 9.5 7 9.5 7-3.75 7-9.5 7-9.5-7-9.5-7Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
			<circle cx="12" cy="12" r="2.75" fill="none" stroke="currentColor" strokeWidth="1.8" />
		</svg>
	)
}

function UserIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M20 21a8.8 8.8 0 0 0-16 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<circle cx="12" cy="8.5" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
		</svg>
	)
}

function LockIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<rect x="5" y="11" width="14" height="10" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
			<path d="M12 15v2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
		</svg>
	)
}

function LeafIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M20 4c-7.5 0-14 4.5-14 11 0 3.2 2.3 5 5 5 6.5 0 11-6.5 11-16Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
			<path d="M7 18c2-3.2 5.5-6.5 11-10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
		</svg>
	)
}

function TruckIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M1 6h16v10H1z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M17 6v8h5l-2-8z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
			<circle cx="6" cy="18" r="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
			<circle cx="18" cy="18" r="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
		</svg>
	)
}

function CheckCircleIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.8" />
			<path d="M8 12l2 2 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	)
}

function ClockIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.8" />
			<path d="M12 6v6l4 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
		</svg>
	)
}

function SparkleIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	)
}

function MailIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<rect x="2" y="4" width="20" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
			<path d="M2 6l10 7 10-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	)
}

function PhoneIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	)
}

function MapIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
			<line x1="9" y1="3" x2="9" y2="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
			<line x1="15" y1="6" x2="15" y2="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	)
}

function MapPinIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
			<circle cx="12" cy="10" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
		</svg>
	)
}

function IdCardIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<rect x="2" y="4" width="20" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
			<circle cx="7" cy="10" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
			<path d="M7 14c-1.5 0-2.5.5-2.5 1.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<line x1="11" y1="9" x2="20" y2="9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<line x1="11" y1="13" x2="20" y2="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<line x1="11" y1="17" x2="20" y2="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
		</svg>
	)
}

export default function Login({ onEnter }: LoginProps) {
	const [showPassword, setShowPassword] = useState(false)
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [selectedRole, setSelectedRole] = useState<'cliente' | 'empleado' | 'admin'>('cliente')
	const [showRegister, setShowRegister] = useState(false)
	const [registerNombres, setRegisterNombres] = useState('')
	const [registerApellidos, setRegisterApellidos] = useState('')
	const [registerEmail, setRegisterEmail] = useState('')
	const [registerPassword, setRegisterPassword] = useState('')
	const [registerDni, setRegisterDni] = useState('')
	const [registerTelefono, setRegisterTelefono] = useState('')
	const [registerDireccion, setRegisterDireccion] = useState('')
	const [registerZonaId, setRegisterZonaId] = useState<number>(1)
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [heroImageIndex, setHeroImageIndex] = useState(0)
	const [heroTransitionImage, setHeroTransitionImage] = useState<string | null>(null)
	const [heroIsFading, setHeroIsFading] = useState(false)
	const [particles, setParticles] = useState<Particle[]>([])
	const pageRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		let fadeTimer: number | null = null
		const heroInterval = window.setInterval(() => {
			setHeroImageIndex((current) => {
				let next = Math.floor(Math.random() * heroImages.length)
				if (next === current) {
					next = (current + 1) % heroImages.length
				}
				setHeroTransitionImage(heroImages[current])
				setHeroIsFading(true)
				if (fadeTimer) {
					window.clearTimeout(fadeTimer)
				}
				fadeTimer = window.setTimeout(() => {
					setHeroIsFading(false)
					setHeroTransitionImage(null)
				}, 1000)
				return next
			})
		}, 12000)

		const arr: Particle[] = Array.from({ length: 28 }, (_, index) => {
			const left = Math.random() * 100
			const size = 8 + Math.random() * 18 // larger bubbles
			const driftX = (Math.random() - 0.5) * 220
			const driftY = -120 - Math.random() * 220
			const durationSec = 12 + Math.random() * 14
			return {
				id: index,
				left: `${left}%`,
				top: `${80 + Math.random() * 18}%`, // spawn near bottom (80-98%)
				size,
				opacity: 0.35 + Math.random() * 0.6,
				duration: `${durationSec}s`,
				delay: `${Math.random() * -8}s`,
				driftX: `${driftX}px`,
				driftY: `${driftY}vh`,
			}
		})

		setParticles(arr)

		return () => {
			window.clearInterval(heroInterval)
			if (fadeTimer) {
				window.clearTimeout(fadeTimer)
			}
		}
	}, [])

	useEffect(() => {
		if (!pageRef.current) {
			return
		}

		let frameId = 0
		let startTime: number | null = null

		const animate = (time: number) => {
			if (startTime === null) {
				startTime = time
			}

			const elapsed = time - startTime
			const hueRotation = 10 + Math.sin(elapsed / 4200) * 45
			pageRef.current?.style.setProperty('--hue-rotation', `${hueRotation}deg`)
			frameId = window.requestAnimationFrame(animate)
		}

		frameId = window.requestAnimationFrame(animate)
		return () => window.cancelAnimationFrame(frameId)
	}, [])

	const heroImage = heroImages[heroImageIndex]

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		setLoading(true)
		setError(null)

		try {
			if (!email || !password) {
				setError('Por favor ingresa email y contraseña')
				return
			}

			const authResponse = await AuthService.login(email, password)
			const usuario = authResponse?.usuario || AuthService.getUsuario()
			const roleMap: Record<string, 'cliente' | 'empleado' | 'admin'> = {
				'CLIENTE': 'cliente',
				'EMPLEADO': 'empleado',
				'ADMIN': 'admin',
			}
			const userRole = roleMap[usuario?.rol || 'CLIENTE'] || 'cliente'

			// Si el rol seleccionado por el usuario no coincide con el rol real, rechazar el inicio de sesión
			if (selectedRole !== userRole) {
				AuthService.logout()
				setError('El rol seleccionado no coincide con su cuenta. Inicio de sesión rechazado.')
				return
			}

			onEnter?.(userRole)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error al iniciar sesion')
		} finally {
			setLoading(false)
		}
	}

	async function handleRegisterSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		setLoading(true)
		setError(null)

		try {
			if (!registerNombres || !registerApellidos || !registerEmail || !registerPassword || !registerDni || !registerTelefono || !registerDireccion || !registerZonaId) {
				setError('Por favor completa todos los campos')
				return
			}

			await AuthService.register(
				registerNombres,
				registerApellidos,
				registerEmail,
				registerPassword,
				registerDni,
				registerTelefono,
				registerDireccion,
				registerZonaId,
			)

			onEnter?.('cliente')
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Error al registrarse')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="login-page" ref={pageRef}>
			<div className="login-particles" aria-hidden="true">
				{particles.map((particle) => (
					<span
						key={particle.id}
						className="login-particle"
						style={{
							left: particle.left,
							top: particle.top,
							width: particle.size,
							height: particle.size,
							opacity: particle.opacity,
							animationDuration: particle.duration,
							animationDelay: particle.delay,
							['--drift-x' as string]: particle.driftX,
							['--drift-y' as string]: particle.driftY,
						}}
					/>
				))}
			</div>
			<main className="login-shell">
				<section className="login-hero" aria-label="Presentacion de Kendall Crop Chemical">
			<div className="login-hero__image login-hero__image--current" style={{ backgroundImage: `linear-gradient(180deg, rgba(180, 241, 179, 0.42) 0%, rgba(175, 235, 163, 0.26) 32%, rgba(27, 56, 32, 0.14) 68%, rgba(19, 40, 24, 0.22) 100%), url('${heroImage}')` }} />
			{heroTransitionImage && (
				<div
					className={`login-hero__image login-hero__image--previous ${heroIsFading ? 'login-hero__image--fade-out' : ''}`}
					style={{ backgroundImage: `linear-gradient(180deg, rgba(180, 241, 179, 0.42) 0%, rgba(175, 235, 163, 0.26) 32%, rgba(27, 56, 32, 0.14) 68%, rgba(19, 40, 24, 0.22) 100%), url('${heroTransitionImage}')` }}
				/>
			)}
					<div className="login-brand">
						<div className="login-brand__swoosh" aria-hidden="true">
							<svg viewBox="0 0 140 36">
								<path d="M14 25c18-13 39-16 61-9 16 5 33 6 51-1" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
							</svg>
						</div>
						<div className="login-brand__text">
							<h1>kendall</h1>
							<p>crop chemical</p>
						</div>
					</div>

					<div className="login-hero__copy">
						<p className="login-kicker">Te ayudamos a cuidar tu campo</p>
						<h2>Agroquimicos y fertilizantes</h2>
						<p>Inicia sesion para revisar datos, administrar procesos y seguir el ritmo del campo en un solo lugar.</p>
					</div>

					<div className="carousel-container">
						<div className="carousel-wrapper">
							<div className="carousel-track">
								<div className="carousel-card">
									<div className="carousel-card-icon">
										<TruckIcon />
									</div>
									<div className="carousel-card-text">
										<span>Entrega rápida</span>
										<span className="carousel-card-label">24-48 horas</span>
									</div>
								</div>
								<div className="carousel-card">
									<div className="carousel-card-icon">
										<CheckCircleIcon />
									</div>
									<div className="carousel-card-text">
										<span>Fácil de usar</span>
										<span className="carousel-card-label">Intuitivo</span>
									</div>
								</div>
								<div className="carousel-card">
									<div className="carousel-card-icon">
										<ClockIcon />
									</div>
									<div className="carousel-card-text">
										<span>24/7</span>
										<span className="carousel-card-label">Soporte</span>
									</div>
								</div>
								<div className="carousel-card">
									<div className="carousel-card-icon">
										<SparkleIcon />
									</div>
									<div className="carousel-card-text">
										<span>Premium</span>
										<span className="carousel-card-label">Calidad</span>
									</div>
								</div>
								<div className="carousel-card">
									<div className="carousel-card-icon">
										<LeafIcon />
									</div>
									<div className="carousel-card-text">
										<span>Ecológico</span>
										<span className="carousel-card-label">100%</span>
									</div>
								</div>
								<div className="carousel-card">
									<div className="carousel-card-icon">
										<TruckIcon />
									</div>
									<div className="carousel-card-text">
										<span>Entrega rápida</span>
										<span className="carousel-card-label">24-48 horas</span>
									</div>
								</div>
								<div className="carousel-card">
									<div className="carousel-card-icon">
										<CheckCircleIcon />
									</div>
									<div className="carousel-card-text">
										<span>Fácil de usar</span>
										<span className="carousel-card-label">Intuitivo</span>
									</div>
								</div>
								<div className="carousel-card">
									<div className="carousel-card-icon">
										<ClockIcon />
									</div>
									<div className="carousel-card-text">
										<span>24/7</span>
										<span className="carousel-card-label">Soporte</span>
									</div>
								</div>
								<div className="carousel-card">
									<div className="carousel-card-icon">
										<SparkleIcon />
									</div>
									<div className="carousel-card-text">
										<span>Premium</span>
										<span className="carousel-card-label">Calidad</span>
									</div>
								</div>
								<div className="carousel-card">
									<div className="carousel-card-icon">
										<LeafIcon />
									</div>
									<div className="carousel-card-text">
										<span>Ecológico</span>
										<span className="carousel-card-label">100%</span>
									</div>
								</div>
							</div>
						</div>
					</div>

					<div className="login-badge" aria-hidden="true">
						<LeafIcon />
					</div>
				</section>

				<section className="login-card" aria-label="Formulario de inicio de sesion">
					<div className="login-card__icon" aria-hidden="true">
						<span>
							<LeafIcon />
						</span>
					</div>

					<h2>{showRegister ? 'Crear cuenta' : 'Bienvenido'}</h2>
					<p className="login-card__subtitle">
						{showRegister ? 'Regi­strate para empezar a comprar' : 'Elige tu acceso y continuar'}
					</p>

					{error && (
						<div style={{
							background: '#fee2e2',
							color: '#991b1b',
							padding: '12px',
							borderRadius: '8px',
							marginBottom: '12px',
							fontSize: '0.9rem',
							textAlign: 'center',
						}}>
							{error}
						</div>
					)}

					{!showRegister && (
						<div className="login-role-switch" role="tablist" aria-label="Tipo de acceso">
							<div
								className="login-role-switch__indicator"
								style={{ left: selectedRole === 'cliente' ? '0%' : selectedRole === 'empleado' ? '33.333%' : '66.666%' }}
							/>
							<button type="button" aria-pressed={selectedRole === 'cliente'} className={selectedRole === 'cliente' ? 'login-role-switch__item login-role-switch__item--active' : 'login-role-switch__item'} onClick={() => setSelectedRole('cliente')}>
								Cliente
							</button>
							<button type="button" aria-pressed={selectedRole === 'empleado'} className={selectedRole === 'empleado' ? 'login-role-switch__item login-role-switch__item--active' : 'login-role-switch__item'} onClick={() => setSelectedRole('empleado')}>
								Empleado
							</button>
							<button type="button" aria-pressed={selectedRole === 'admin'} className={selectedRole === 'admin' ? 'login-role-switch__item login-role-switch__item--active' : 'login-role-switch__item'} onClick={() => setSelectedRole('admin')}>
								Admin
							</button>
						</div>
					)}

					{showRegister ? (
						<form className="login-form" onSubmit={handleRegisterSubmit}>
							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
									<UserIcon />
								</span>
								<input
									type="text"
									placeholder="Nombre(s)"
									value={registerNombres}
									onChange={(event) => setRegisterNombres(event.target.value)}
									disabled={loading}
								/>
							</label>

							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
									<UserIcon />
								</span>
								<input
									type="text"
									placeholder="Apellido(s)"
									value={registerApellidos}
									onChange={(event) => setRegisterApellidos(event.target.value)}
									disabled={loading}
								/>
							</label>

							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
								<MailIcon />
							</span>
							<input
									type="email"
									placeholder="Correo electrónico"
									value={registerEmail}
									onChange={(event) => setRegisterEmail(event.target.value)}
									disabled={loading}
								/>
							</label>

							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
								<IdCardIcon />
							</span>
							<input
									type="number"
									placeholder="DNI"
									value={registerDni}
									onChange={(event) => setRegisterDni(event.target.value)}
									disabled={loading}
								/>
							</label>

							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
								<PhoneIcon />
							</span>
							<input
									type="number"
									placeholder="Teléfono"
									value={registerTelefono}
									onChange={(event) => setRegisterTelefono(event.target.value)}
									disabled={loading}
								/>
							</label>

							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
								<MapIcon />
							</span>
							<input
									type="text"
									placeholder="Dirección"
									value={registerDireccion}
									onChange={(event) => setRegisterDireccion(event.target.value)}
									disabled={loading}
								/>
							</label>

							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
								<MapPinIcon />
							</span>
							<select
									disabled={loading}
								>
									<option value={1}>Norte chico</option>
									<option value={2}>La libertad</option>
									<option value={3}>Ancash</option>
								</select>
							</label>

							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
									<LockIcon />
								</span>
								<input
									type="password"
									placeholder="Contraseña"
									value={registerPassword}
									onChange={(event) => setRegisterPassword(event.target.value)}
									disabled={loading}
								/>
							</label>

							<button type="submit" className="login-button" disabled={loading}>
								{loading ? 'Creando cuenta...' : 'Crear cuenta'}
							</button>

							<button
								type="button"
								onClick={() => {
									setShowRegister(false)
									setError(null)
								}}
								style={{ background: 'transparent', border: 'none', color: '#2f7a3e', cursor: 'pointer', marginTop: '8px' }}
								disabled={loading}
							>
								Volver al login
							</button>
						</form>
					) : (
						<form className="login-form" onSubmit={handleSubmit}>
							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
									<UserIcon />
								</span>
								<input
									type="email"
									placeholder="Correo electrónico"
									value={email}
									onChange={(event) => setEmail(event.target.value)}
									autoComplete="email"
									disabled={loading}
								/>
							</label>

							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
									<LockIcon />
								</span>
								<input
									type={showPassword ? 'text' : 'password'}
									placeholder="Contraseña"
									value={password}
									onChange={(event) => setPassword(event.target.value)}
									autoComplete="current-password"
									disabled={loading}
								/>
								<button
									type="button"
									className="login-field__toggle"
									onClick={() => setShowPassword((currentValue) => !currentValue)}
									aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
									disabled={loading}
								>
									<EyeIcon hidden={showPassword} />
								</button>
							</label>

							<div className="login-actions">
								<label className="login-remember">
									<input type="checkbox" disabled={loading} />
									<span>Recordarme</span>
								</label>

								<a href="#" className="login-link" onClick={(e) => { e.preventDefault() }}>
									¿Olvidaste tu contraseña?
								</a>
							</div>

							<button type="submit" className="login-button" disabled={loading}>
								{loading ? 'Iniciando sesion...' : selectedRole === 'empleado' ? 'Ingresar como empleado' : selectedRole === 'admin' ? 'Ingresar como admin' : 'Iniciar sesion'}
							</button>
						</form>
					)}

			{!showRegister && (
				<div className="login-bottom-row">
					<button
						type="button"
						className="login-register-link"
						onClick={() => {
							setShowRegister(true)
							setError(null)
						}}
						disabled={loading}
					>
						Crear cuenta
					</button>

					<button type="button" className="login-guest" onClick={() => onEnter?.('invitado')} disabled={loading}>
						Entrar como invitado
					</button>
				</div>
			)}
		</section>
		</main>
	</div>
)
}
