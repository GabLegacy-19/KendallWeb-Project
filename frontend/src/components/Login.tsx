import type { FormEvent } from 'react'
import { useState } from 'react'
import './Login.css'

type LoginProps = {
	onEnter?: (role: 'cliente' | 'empleado' | 'invitado' | 'admin') => void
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

function ShieldIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M12 3 5 6v5c0 4.65 3.04 8.95 7 10 3.96-1.05 7-5.35 7-10V6l-7-3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
			<path d="m9.2 12.2 1.8 1.8 3.8-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	)
}

function ClockIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
			<path d="M12 7.5V12l3 1.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	)
}

function ChartIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M4 19h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<path d="M7 16v-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<path d="M12 16V8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<path d="M17 16v-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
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

function GoogleMark() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M21.35 11.1H12v2.95h5.36a4.58 4.58 0 0 1-2.01 2.98v2.47h3.25c1.9-1.75 2.98-4.32 2.98-7.34 0-.7-.07-1.25-.23-2.06Z" fill="#4285F4" />
			<path d="M12 21c2.7 0 4.96-.89 6.62-2.42l-3.25-2.47c-.9.6-2.05.96-3.37.96-2.58 0-4.78-1.74-5.56-4.1H3.06v2.58C4.7 18.76 8 21 12 21Z" fill="#34A853" />
			<path d="M6.44 13.03A6.7 6.7 0 0 1 6.1 11c0-.72.12-1.42.34-2.03V6.39H3.06A10.98 10.98 0 0 0 1 11c0 1.77.43 3.44 1.18 4.9l4.26-2.87Z" fill="#FBBC05" />
			<path d="M12 5.4c1.48 0 2.8.51 3.84 1.52l2.87-2.87C16.94 2.33 14.68 1.5 12 1.5c-4 0-7.3 2.24-8.94 5.5l3.38 2.62C7.22 6.86 9.42 5.4 12 5.4Z" fill="#EA4335" />
		</svg>
	)
}

export default function Login({ onEnter }: LoginProps) {
	const [showPassword, setShowPassword] = useState(false)
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [selectedRole, setSelectedRole] = useState<'cliente' | 'empleado' | 'admin'>('cliente')
	const [showRegister, setShowRegister] = useState(false)
	const [registerName, setRegisterName] = useState('')
	const [registerEmail, setRegisterEmail] = useState('')
	const [registerPassword, setRegisterPassword] = useState('')

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		onEnter?.(selectedRole)
	}

	function handleRegisterSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		onEnter?.('cliente')
	}

	return (
		<div className="login-page">
			<main className="login-shell">
				<section className="login-hero" aria-label="Presentación de Kendall Crop Chemical">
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
						<p className="login-kicker">Acceso centralizado</p>
						<h2>Controla tus operaciones con una vista clara y segura.</h2>
						<p>Inicia sesión para revisar datos, administrar procesos y seguir el ritmo del campo en un solo lugar.</p>
					</div>

					<div className="login-badge" aria-hidden="true">
						<LeafIcon />
					</div>
				</section>

				<section className="login-card" aria-label="Formulario de inicio de sesión">
					<div className="login-card__icon" aria-hidden="true">
						<span>
							<LeafIcon />
						</span>
					</div>

					<h2>{showRegister ? 'Crear cuenta' : 'Bienvenido'}</h2>
					<p className="login-card__subtitle">
						{showRegister ? 'Regístrate para empezar a comprar' : 'Elige tu acceso y continúa'}
					</p>

					<div className="login-role-switch" role="tablist" aria-label="Tipo de acceso">
						<button type="button" className={selectedRole === 'cliente' ? 'login-role-switch__active' : ''} onClick={() => setSelectedRole('cliente')}>
							Cliente
						</button>
						<button type="button" className={selectedRole === 'empleado' ? 'login-role-switch__active' : ''} onClick={() => setSelectedRole('empleado')}>
							Empleado
						</button>
						<button type="button" className={selectedRole === 'admin' ? 'login-role-switch__active' : ''} onClick={() => setSelectedRole('admin')}>
							Admin
						</button>
					</div>

					{showRegister ? (
						<form className="login-form" onSubmit={handleRegisterSubmit}>
							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
									<UserIcon />
								</span>
								<input
									type="text"
									placeholder="Nombre completo"
									value={registerName}
									onChange={(event) => setRegisterName(event.target.value)}
								/>
							</label>

							<label className="login-field">
								<span className="login-field__icon" aria-hidden="true">
									<UserIcon />
								</span>
								<input
									type="email"
									placeholder="Correo electrónico"
									value={registerEmail}
									onChange={(event) => setRegisterEmail(event.target.value)}
								/>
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
								/>
							</label>

							<button type="submit" className="login-button">
								Crear cuenta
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
								/>
								<button
									type="button"
									className="login-field__toggle"
									onClick={() => setShowPassword((currentValue) => !currentValue)}
									aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
								>
									<EyeIcon hidden={showPassword} />
								</button>
							</label>

							<div className="login-actions">
								<label className="login-remember">
									<input type="checkbox" />
									<span>Recordarme</span>
								</label>

								<a href="#" className="login-link">
									¿Olvidaste tu contraseña?
								</a>
							</div>

							<button type="submit" className="login-button">
								{selectedRole === 'admin'
									? 'Ingresar como admin'
									: selectedRole === 'empleado'
										? 'Ingresar como empleado'
										: 'Iniciar sesión'}
							</button>
						</form>
					)}

					<div className="login-divider">
						<span />
						<p>o continúa con</p>
						<span />
					</div>

					<button type="button" className="login-google">
						<GoogleMark />
						<span>Continuar con Google</span>
					</button>

					<div className="login-bottom-row">
						<button type="button" className="login-register-link" onClick={() => setShowRegister(true)}>
							Crear cuenta
						</button>

						<button type="button" className="login-guest" onClick={() => onEnter?.('invitado')}>
							Entrar como invitado
						</button>
					</div>
				</section>
			</main>

			<footer className="login-footer">
				<article>
					<ShieldIcon />
					<div>
						<h3>Seguro</h3>
						<p>Tu información está protegida</p>
					</div>
				</article>

				<article>
					<ClockIcon />
					<div>
						<h3>En tiempo real</h3>
						<p>Datos actualizados al instante</p>
					</div>
				</article>

				<article>
					<ChartIcon />
					<div>
						<h3>Eficiente</h3>
						<p>Gestiona tu negocio de forma simple</p>
					</div>
				</article>

				<article>
					<LeafIcon />
					<div>
						<h3>Sostenible</h3>
						<p>Cuidamos el campo y el futuro</p>
					</div>
				</article>
			</footer>
		</div>
	)
}
