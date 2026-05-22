
import { useMemo, useState } from 'react'
import ChatIA from './ChatIA'
import { initialAiChat, initialTracking, initialVendorChat, orderHistory, products } from './mockData'
import Navbar from './Navbar'
import Perfil from './Perfil'
import ProductCart from './ProductCart'
import ProductGrid from './ProductGrid'
import './Principal.css'
import './ProductCart.css'
import './SeccionPago.css'
import './Perfil.css'
import SeccionPago from './SeccionPago'
import type { CartItem, ChatMessage, ClientSection, Product, TrackingStep } from './types'

type PrincipalProps = {
  variant?: 'cliente' | 'guest'
  onLogout?: () => void
}

function nextId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

export default function Principal({ variant = 'cliente', onLogout }: PrincipalProps) {
  const [activeCategory, setActiveCategory] = useState('Todos')
  const [currentSection, setCurrentSection] = useState<ClientSection>('catalogo')
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [trackingSteps, setTrackingSteps] = useState<TrackingStep[]>(initialTracking)
  const [currentOrderId, setCurrentOrderId] = useState('KD-2026-0500')
  const [vendorMessages, setVendorMessages] = useState<ChatMessage[]>(initialVendorChat)
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>(initialAiChat)

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'Todos') {
      return products
    }

    if (activeCategory === 'Ofertas') {
      return products.filter((product) => typeof product.discount === 'number')
    }

    return products.filter((product) => product.category.toLowerCase() === activeCategory.toLowerCase())
  }, [activeCategory])

  const cartCount = variant === 'guest' ? 0 : cartItems.reduce((total, item) => total + item.quantity, 0)

  function handleAddToCart(product: Product) {
    setCartItems((currentItems) => {
      const found = currentItems.find((item) => item.product.id === product.id)

      if (found) {
        return currentItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }

      return [...currentItems, { product, quantity: 1 }]
    })
  }

  function handleChangeQty(productId: string, nextQty: number) {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: nextQty < 1 ? 1 : nextQty }
            : item,
        ),
    )
  }

  function handleRemoveFromCart(productId: string) {
    setCartItems((currentItems) => currentItems.filter((item) => item.product.id !== productId))
  }

  function handleConfirmPayment() {
    setCurrentOrderId(`KD-2026-${Math.floor(Math.random() * 9000) + 1000}`)
    setTrackingSteps((steps) =>
      steps.map((step, index) => (index < 2 ? { ...step, done: true } : { ...step, done: false })),
    )
    setCartItems([])
    setCurrentSection('rastreo')
  }

  function handleSendVendorMessage(text: string) {
    setVendorMessages((messages) => [
      ...messages,
      { id: nextId('vendor-user'), role: 'user', text, timestamp: 'Ahora' },
      {
        id: nextId('vendor-reply'),
        role: 'vendor',
        text: 'Perfecto, gracias por el mensaje. Te confirmo novedades en breve.',
        timestamp: 'Ahora',
      },
    ])
  }

  function handleSendAiMessage(text: string) {
    setAiMessages((messages) => [
      ...messages,
      { id: nextId('ai-user'), role: 'user', text, timestamp: 'Ahora' },
      {
        id: nextId('ai-reply'),
        role: 'assistant',
        text: 'Respuesta simulada: valida dosis, modo de aplicacion y compatibilidad con tu cultivo.',
        timestamp: 'Ahora',
      },
    ])
  }

  function renderSection() {
    if (variant === 'guest') {
      return (
        <ProductGrid
          products={filteredProducts}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          onAddToCart={() => undefined}
          readOnly
        />
      )
    }

    if (currentSection === 'catalogo') {
      return (
        <ProductGrid
          products={filteredProducts}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          onAddToCart={handleAddToCart}
        />
      )
    }

    if (currentSection === 'carrito') {
      return (
        <main className="client-shell client-main-single">
          <ProductCart
            items={cartItems}
            onChangeQty={handleChangeQty}
            onRemove={handleRemoveFromCart}
            onContinueShopping={() => setCurrentSection('catalogo')}
            onCheckout={() => setCurrentSection('pago')}
          />
        </main>
      )
    }

    if (currentSection === 'pago') {
      return (
        <main className="client-shell client-main-single">
          <SeccionPago
            items={cartItems}
            onBack={() => setCurrentSection('carrito')}
            onConfirmPayment={handleConfirmPayment}
          />
        </main>
      )
    }

    if (currentSection === 'chat-ia') {
      return (
        <main className="client-shell client-main-single">
          <ChatIA
            messages={aiMessages}
            onSend={handleSendAiMessage}
            onBackToCatalog={() => setCurrentSection('catalogo')}
          />
        </main>
      )
    }

    return (
      <main className="client-shell client-main-single">
        <Perfil
          mode={currentSection}
          products={products}
          orders={orderHistory}
          trackingOrderId={currentOrderId}
          trackingEta="Mañana entre 4:00 PM y 6:00 PM"
          trackingSteps={trackingSteps}
          vendorMessages={vendorMessages}
          onSendVendorMessage={handleSendVendorMessage}
          onGoVendorChat={() => setCurrentSection('chat-vendedor')}
          onNavigateSection={setCurrentSection}
          onGoCatalog={() => setCurrentSection('catalogo')}
        />
      </main>
    )
  }

  return (
    <div className="client-page">
      <Navbar
        cartCount={cartCount}
        onNavigate={setCurrentSection}
        onGoHome={() => setCurrentSection('catalogo')}
        onLogout={onLogout}
        guestMode={variant === 'guest'}
      />
      {renderSection()}

      {variant !== 'guest' && currentSection === 'catalogo' && (
        <button
          type="button"
          className="ai-assistant-button"
          aria-label="Abrir asistente IA"
          onClick={() => setCurrentSection('chat-ia')}
        >
          IA
        </button>
      )}
    </div>
  )
}

