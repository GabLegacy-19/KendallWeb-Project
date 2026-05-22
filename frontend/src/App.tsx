import { useState } from 'react'
import Login from './components/Login'
import Principal from './components/Cliente/Principal'
import EmployeePrincipal from './components/Empleado/Principal'

export default function App() {
	const [screen, setScreen] = useState<'login' | 'cliente' | 'empleado' | 'invitado'>('login')

	return screen === 'login' ? (
		<Login onEnter={(role) => setScreen(role)} />
	) : screen === 'empleado' ? (
		<EmployeePrincipal onLogout={() => setScreen('login')} />
	) : screen === 'invitado' ? (
		<Principal variant="guest" onLogout={() => setScreen('login')} />
	) : (
		<Principal variant="cliente" onLogout={() => setScreen('login')} />
	)
}
