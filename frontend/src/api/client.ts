const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export class ApiClient {
  private static baseUrl = BASE_URL

  static async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`
    const token = localStorage.getItem('token')

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    // Merge with provided headers, but not overwriting our defaults
    const providedHeaders = options.headers
    if (providedHeaders) {
      const headersToAdd = providedHeaders instanceof Headers 
        ? Object.fromEntries(providedHeaders.entries())
        : providedHeaders as Record<string, string>
      Object.assign(headers, headersToAdd)
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}`
      try {
        const contentType = response.headers.get('content-type') || ''
        if (contentType.includes('application/json')) {
          const errorData = await response.json()
          errorMessage = errorData?.message || errorData?.error || errorMessage
        } else {
          const text = await response.text()
          errorMessage = text || errorMessage
        }
      } catch {
        // Keep the generic HTTP error if the response body cannot be read.
      }
      throw new Error(errorMessage)
    }

    if (response.status === 204) {
      return undefined as T
    }

    const text = await response.text()
    if (!text) {
      return undefined as T
    }

    const data = JSON.parse(text)
    return data
  }

  static get<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'GET' })
  }

  static post<T>(endpoint: string, body: unknown) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    })
  }

  static put<T>(endpoint: string, body: unknown) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    })
  }

  static delete<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }
}
