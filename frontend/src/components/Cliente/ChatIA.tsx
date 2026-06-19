import { useState } from 'react'
import type { FormEvent } from 'react'
import './ChatIA.css'
import type { ChatMessage } from '../../api/types'

type ChatIAProps = {
  messages: ChatMessage[]
  onSend: (text: string) => Promise<void>
  onBackToCatalog: () => void
}

export default function ChatIA({ messages, onSend, onBackToCatalog }: ChatIAProps) {
  const [input, setInput] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!input.trim() || submitting) {
      return
    }

    setSubmitting(true)
    await onSend(input.trim())
    setInput('')
    setSubmitting(false)
  }

  return (
    <section className="client-section-panel">
      <header className="client-section-header">
        <h2>Chat IA</h2>
        <p>Consulta recomendaciones de productos y uso agricola.</p>
      </header>

      <div className="ia-chat-box">
        {messages.map((message) => (
          <article
            key={message.id}
            className={message.role === 'user' ? 'ia-chat-bubble ia-chat-bubble--user' : 'ia-chat-bubble ia-chat-bubble--assistant'}
          >
            {message.role === 'assistant' && message.aiRecommendations?.length ? (
              <>
                <p>{message.aiResumen ?? message.text}</p>
                <div className="ia-recommendations">
                  {message.aiRecommendations.map((item, index) => (
                    <div key={index} className="ia-recommendation-card">
                      <h3>{item.nombre}</h3>
                      <p><strong>Marca:</strong> {item.marca}</p>
                      <p><strong>Descripción:</strong> {item.descripcion}</p>
                      <p><strong>Precio:</strong> {item.precio}</p>
                      <p><strong>Por qué:</strong> {item.razon}</p>
                      <p><strong>Asesoramiento:</strong> {item.asesoramiento}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p>{message.text}</p>
            )}
            <span>{message.timestamp}</span>
          </article>
        ))}
      </div>

      <form className="ia-chat-form" onSubmit={handleSubmit}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Escribe tu consulta para la IA..."
          disabled={submitting}
        />
        <button type="submit" disabled={submitting}>
          {submitting ? 'Enviando...' : 'Enviar'}
        </button>
      </form>

      <button type="button" className="ia-back" onClick={onBackToCatalog} disabled={submitting}>
        Volver al catalogo
      </button>
    </section>
  )
}
