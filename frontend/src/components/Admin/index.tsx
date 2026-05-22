import type { FC } from 'react'
import AdminPrincipal from './Principal'

type AdminProps = {
	onLogout?: () => void
}

const Admin: FC<AdminProps> = ({ onLogout }) => {
	return (
		<div style={{ position: 'relative' }}>
			<AdminPrincipal />
			{onLogout && (
				<button
					type="button"
					onClick={() => {
						if (confirm('¿Deseas cerrar sesión?')) {
							onLogout()
						}
					}}
					style={{
						position: 'fixed',
						bottom: 20,
						right: 20,
						padding: '10px 16px',
						background: '#ef4444',
						color: 'white',
						border: 'none',
						borderRadius: '8px',
						cursor: 'pointer',
						zIndex: 100,
						fontWeight: 600,
						fontSize: '0.9rem',
						boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
						transition: 'all 160ms ease',
					}}
					onMouseEnter={(event) => {
						event.currentTarget.style.background = '#dc2626'
						event.currentTarget.style.transform = 'translateY(-2px)'
						event.currentTarget.style.boxShadow = '0 8px 16px rgba(239, 68, 68, 0.4)'
					}}
					onMouseLeave={(event) => {
						event.currentTarget.style.background = '#ef4444'
						event.currentTarget.style.transform = 'translateY(0)'
						event.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)'
					}}
				>
					Cerrar sesión
				</button>
			)}
		</div>
	)
}

export default Admin
