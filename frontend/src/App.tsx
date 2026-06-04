import { useState } from 'react'
import Login from './components/Login'
import AdminPrincipal from './components/Admin/Principal'
import Principal from './components/Cliente/Principal'
import EmployeePrincipal from './components/Empleado/Principal'
import Admin from './components/Admin'

export default function App() {
	const [screen, setScreen] = useState<'login' | 'cliente' | 'empleado' | 'invitado' | 'admin'>('login')

	return screen === 'login' ? (
		<Login onEnter={(role) => setScreen(role)} />
	) : screen === 'admin' ? (
		<Admin onLogout={() => setScreen('login')} />
	) : screen === 'empleado' ? (
		<EmployeePrincipal onLogout={() => setScreen('login')} />
	) : screen === 'invitado' ? (
		<Principal variant="guest" onLogout={() => setScreen('login')} />
	) : (
		<Principal variant="cliente" onLogout={() => setScreen('login')} />
	)
}
