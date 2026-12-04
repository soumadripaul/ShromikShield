export class ApiError extends Error {
  readonly status: number | null

  constructor(message: string, status: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (error instanceof Response) {
    return new ApiError('The service could not complete the request.', error.status)
  }

  return new ApiError(
    error instanceof Error ? error.message : 'The service could not complete the request.',
  )
}

export async function requestJson<T>(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<T> {
  let response: Response

  try {
    response = await fetch(input, init)
  } catch (error) {
    throw normalizeApiError(error)
  }

  if (!response.ok) {
    throw normalizeApiError(response)
  }

  try {
    return await response.json() as T
  } catch (error) {
    throw normalizeApiError(error)
  }
}
