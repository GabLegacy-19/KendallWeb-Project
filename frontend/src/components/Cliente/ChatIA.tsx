import { useState } from 'react'
import './ChatIA.css'
import type { ChatMessage } from './types'

type ChatIAProps = {
  messages: ChatMessage[]
  onSend: (text: string) => void
  onBackToCatalog: () => void
}

export default function ChatIA({ messages, onSend, onBackToCatalog }: ChatIAProps) {
  const [input, setInput] = useState('')

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!input.trim()) {
      return
    }
    onSend(input.trim())
    setInput('')
  }

  return (
    <section className="client-section-panel">
      <header className="client-section-header">
        <h2>Chat IA (simulado)</h2>
        <p>Consulta recomendaciones de productos y uso agricola.</p>
      </header>

      <div className="ia-chat-box">
        {messages.map((message) => (
          <article
            key={message.id}
            className={message.role === 'user' ? 'ia-chat-bubble ia-chat-bubble--user' : 'ia-chat-bubble ia-chat-bubble--assistant'}
          >
            <p>{message.text}</p>
            <span>{message.timestamp}</span>
          </article>
        ))}
      </div>

      <form className="ia-chat-form" onSubmit={handleSubmit}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Escribe tu consulta para la IA..."
        />
        <button type="submit">Enviar</button>
      </form>

      <button type="button" className="ia-back" onClick={onBackToCatalog}>Volver al catalogo</button>
    </section>
  )
}
