import { useEffect, useMemo, useState } from 'react'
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
	const [viewMode, setViewMode] = useState<'activos' | 'historial'>('activos')
	const [trackingFilter, setTrackingFilter] = useState('')
	const closedStatuses = new Set(['ENTREGADO', 'CANCELADO'])

	const activeThreads = useMemo(
		() => chatThreads.filter((thread) => !closedStatuses.has(String(thread.pedidoEstado || '').toUpperCase())),
		[chatThreads],
	)
	const historyThreads = useMemo(
		() => chatThreads.filter((thread) => closedStatuses.has(String(thread.pedidoEstado || '').toUpperCase())),
		[chatThreads],
	)

	useEffect(() => {
		if (viewMode === 'activos' && activeThreads.length === 0 && historyThreads.length > 0) {
			setViewMode('historial')
		}

		if (viewMode === 'historial' && historyThreads.length === 0 && activeThreads.length > 0) {
			setViewMode('activos')
		}
	}, [activeThreads.length, historyThreads.length, viewMode])

	const scopedThreads = viewMode === 'activos' ? activeThreads : historyThreads
	const visibleThreads = scopedThreads.filter((thread) => {
		const normalized = trackingFilter.trim().toLowerCase()
		if (!normalized) {
			return true
		}

		const tracking = String(thread.pedidoCodigo || `#${thread.pedidoId || thread.clienteId}`).toLowerCase()
		return tracking.includes(normalized)
	})

	const activeSelectedThread = visibleThreads.find((thread) => thread.pedidoId === selectedThread?.pedidoId) || visibleThreads[0]
	const isChatClosed = Boolean(activeSelectedThread && closedStatuses.has(String(activeSelectedThread.pedidoEstado || '').toUpperCase()))
	const statusLabel = String(activeSelectedThread?.pedidoEstado || '').toUpperCase() === 'ENTREGADO'
		? 'Entregado'
		: String(activeSelectedThread?.pedidoEstado || '').toUpperCase() === 'CANCELADO'
			? 'Cancelado'
			: 'Activo'

	useEffect(() => {
		if (activeSelectedThread?.pedidoId != null && activeSelectedThread.pedidoId !== selectedThread?.pedidoId) {
			onSelectThread(activeSelectedThread.pedidoId)
		}
	}, [activeSelectedThread, onSelectThread, selectedThread?.pedidoId])

	if (chatThreads.length === 0) {
		return <p className="emp-empty">Aun no hay clientes vinculados a pedidos o mensajes.</p>
	}

	return (
		<div className="emp-chat-layout">
			<aside className="emp-chat-list">
				<div className="emp-chat-toolbar">
					<div className="emp-chat-tabs">
						<button
							type="button"
							className={viewMode === 'activos' ? 'emp-chat-tab emp-chat-tab--active' : 'emp-chat-tab'}
							onClick={() => setViewMode('activos')}
						>
							Activos ({activeThreads.length})
						</button>
						<button
							type="button"
							className={viewMode === 'historial' ? 'emp-chat-tab emp-chat-tab--active' : 'emp-chat-tab'}
							onClick={() => setViewMode('historial')}
						>
							Historial ({historyThreads.length})
						</button>
					</div>
					<label className="emp-chat-search">
						<i className="bi bi-upc-scan" aria-hidden="true" />
						<input
							placeholder="Buscar por tracking..."
							value={trackingFilter}
							onChange={(event) => setTrackingFilter(event.target.value)}
						/>
					</label>
				</div>

				{visibleThreads.map((thread) => (
					<button
						key={thread.pedidoId ?? thread.clienteId}
						type="button"
						className={thread.pedidoId === activeSelectedThread?.pedidoId ? 'emp-chat-contact emp-chat-contact--active' : 'emp-chat-contact'}
						onClick={() => onSelectThread(thread.pedidoId ?? null)}
					>
						<span className="emp-message__avatar">{initials(thread.cliente)}</span>
						<span>
							<strong>{thread.cliente}</strong>
							<small>{thread.pedidoCodigo || `Tracking #${thread.pedidoId || thread.clienteId}`}</small>
						</span>
					</button>
				))}
				{visibleThreads.length === 0 && <p className="emp-empty">No hay sesiones para ese tracking.</p>}
			</aside>

			<div className="emp-chat-window">
				<div className="emp-chat-window__header">
					<div>
						<strong>{activeSelectedThread?.cliente}</strong>
						<span>{activeSelectedThread?.pedidoCodigo || 'Conversacion general'}</span>
					</div>
					<span className={isChatClosed ? 'emp-chat-window__status emp-chat-window__status--closed' : 'emp-chat-window__status'}><i className="bi bi-chat-dots-fill me-2" aria-hidden="true" />{statusLabel}</span>
				</div>

				<div className="emp-chat-messages">
					{activeSelectedThread?.messages.length ? (
						activeSelectedThread.messages.map((message) => (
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
						placeholder={
							isChatClosed
								? 'Sesion cerrada: pedido entregado o cancelado.'
								: 'Escribe una respuesta para el cliente...'
						}
						disabled={isChatClosed || !activeSelectedThread}
					/>
					<button type="submit" disabled={isChatClosed || !chatDraft.trim() || !activeSelectedThread}><i className="bi bi-send-fill me-2" aria-hidden="true" />Enviar</button>
				</form>
			</div>
		</div>
	)
}
