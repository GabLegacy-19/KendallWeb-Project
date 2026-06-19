import type { ChatMessage } from './types'

export type VendorChatThread = {
  clienteId: number
  cliente: string
  pedidoCodigo?: string
  updatedAt: string
  messages: ChatMessage[]
}

const STORAGE_KEY = 'kendall.vendorChatThreads'
const CHAT_UPDATED_EVENT = 'kendall:vendor-chat-updated'

function readThreads(): VendorChatThread[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeThreads(threads: VendorChatThread[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(threads))
  window.dispatchEvent(new CustomEvent(CHAT_UPDATED_EVENT))
}

export function listVendorChatThreads() {
  return readThreads().sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
}

export function getVendorChatThread(clienteId: number, cliente: string, pedidoCodigo?: string) {
  const threads = readThreads()
  const existing = threads.find((thread) => thread.clienteId === clienteId)

  if (existing) {
    return existing
  }

  const created: VendorChatThread = {
    clienteId,
    cliente,
    pedidoCodigo,
    updatedAt: new Date().toISOString(),
    messages: [],
  }
  writeThreads([...threads, created])
  return created
}

export function upsertVendorChatThread(thread: VendorChatThread) {
  const threads = readThreads()
  const nextThreads = threads.some((item) => item.clienteId === thread.clienteId)
    ? threads.map((item) => (item.clienteId === thread.clienteId ? thread : item))
    : [...threads, thread]
  writeThreads(nextThreads)
}

export function addVendorChatMessage(
  clienteId: number,
  cliente: string,
  pedidoCodigo: string | undefined,
  message: ChatMessage,
) {
  const thread = getVendorChatThread(clienteId, cliente, pedidoCodigo)
  const updatedThread: VendorChatThread = {
    ...thread,
    cliente,
    pedidoCodigo: pedidoCodigo || thread.pedidoCodigo,
    updatedAt: new Date().toISOString(),
    messages: [...thread.messages, message],
  }
  upsertVendorChatThread(updatedThread)
  return updatedThread
}

export function subscribeVendorChatThreads(callback: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY) {
      callback()
    }
  }

  window.addEventListener(CHAT_UPDATED_EVENT, callback)
  window.addEventListener('storage', handleStorage)

  return () => {
    window.removeEventListener(CHAT_UPDATED_EVENT, callback)
    window.removeEventListener('storage', handleStorage)
  }
}
