import type { FormEvent } from 'react'
import { initials } from '../../api'
import type { VendorChatThread } from '../../api/localChat'
import './ChatCliente.css'

type ChatClienteSectionProps = {
	chatThreads: VendorChatThread[]
	selectedThread?: VendorChatThread
	chatDraft: string
	onSelectThread: (pedidoId: number | null) => void
	onDraftChange: (value: string) => void
	onSendMessage: (event: FormEvent<HTMLFormElement>) => void
}

export default function ChatClienteSection({
	chatThreads,
	selectedThread,
	chatDraft,
	onSelectThread,
	onDraftChange,
	onSendMessage,
}: ChatClienteSectionProps) {
	if (chatThreads.length === 0) {
		return <p className="emp-empty">Aun no hay clientes vinculados a pedidos o mensajes.</p>
	}

	return (
		<div className="emp-chat-layout">
			<aside className="emp-chat-list">
				{chatThreads.map((thread) => (
					<button
						key={thread.pedidoId ?? thread.clienteId}
						type="button"
						className={thread.pedidoId === selectedThread?.pedidoId ? 'emp-chat-contact emp-chat-contact--active' : 'emp-chat-contact'}
						onClick={() => onSelectThread(thread.pedidoId ?? null)}
					>
						<span className="emp-message__avatar">{initials(thread.cliente)}</span>
						<span>
							<strong>{thread.cliente}</strong>
							<small>{thread.pedidoCodigo || `Cliente #${thread.clienteId}`}</small>
						</span>
					</button>
				))}
			</aside>

			<div className="emp-chat-window">
				<div className="emp-chat-window__header">
					<div>
						<strong>{selectedThread?.cliente}</strong>
						<span>{selectedThread?.pedidoCodigo || 'Conversacion general'}</span>
					</div>
					<span className="emp-chat-window__status"><i className="bi bi-chat-dots-fill me-2" aria-hidden="true" />Activo</span>
				</div>

				<div className="emp-chat-messages">
					{selectedThread?.messages.length ? (
						selectedThread.messages.map((message) => (
							<div
								key={message.id}
								className={message.role === 'vendor' ? 'emp-chat-bubble emp-chat-bubble--employee' : 'emp-chat-bubble emp-chat-bubble--client'}
							>
								<p>{message.text}</p>
								<span>{message.timestamp}</span>
							</div>
						))
					) : (
						<p className="emp-empty">Este cliente aun no envio mensajes. Puedes iniciar la conversacion.</p>
					)}
				</div>

				<form className="emp-chat-form" onSubmit={onSendMessage}>
					<input
						value={chatDraft}
						onChange={(event) => onDraftChange(event.target.value)}
						placeholder="Escribe una respuesta para el cliente..."
					/>
					<button type="submit"><i className="bi bi-send-fill me-2" aria-hidden="true" />Enviar</button>
				</form>
			</div>
		</div>
	)
}
