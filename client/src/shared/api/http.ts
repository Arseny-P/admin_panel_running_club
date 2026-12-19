const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

interface RequestOptions {
  token?: string
  signal?: AbortSignal
  method?: 'GET' | 'POST' | 'PATCH'
  body?: object
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, signal, method, body } = options
  const headers = new Headers({ Accept: 'application/json' })
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  const response = await fetch(`${baseUrl}${path}`, {
    signal,
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (response.ok) return response.json() as Promise<T>

  const payload: { error?: { code?: string; message?: string; details?: unknown } } | null =
    await response.json().catch(() => null)
  throw new ApiError(
    response.status,
    payload?.error?.code ?? 'HTTP_ERROR',
    payload?.error?.message ?? response.statusText,
    payload?.error?.details,
  )
}
