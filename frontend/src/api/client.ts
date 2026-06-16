const BASE_URL = 'http://localhost:8080/api'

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
      let errorData: any = {}
      try {
        errorData = await response.json()
      } catch (e) {
        // Response is not JSON
      }
      const errorMessage = errorData?.message || errorData?.error || `HTTP ${response.status}`
      throw new Error(errorMessage)
    }

    const data = await response.json()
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
