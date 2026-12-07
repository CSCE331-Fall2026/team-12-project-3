const backendUrl = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, '')

/**
 * Sends an HTTP request to the Panda Express backend API.
 *
 * Use this helper instead of calling `fetch` directly so every request follows the same
 * routing rules. The backend base URL is configured through the frontend environment.
 *
 * @category API client
 * @param {string} path - API path beginning with `/`, relative to the backend root.
 * @param {RequestInit} [init] - Optional request options such as method, headers, and body.
 * @returns {Promise<Response>} The raw backend response. Inspect `ok` and `status` before reading the body.
 * @throws {Error} When the backend base URL is not configured; the returned promise rejects.
 * @example
 * const response = await apiFetch('/customer/menuitems')
 * if (!response.ok) throw new Error('The menu could not be loaded.')
 * const items = await response.json()
 */
export function apiFetch(path: string, init?: RequestInit) {
  if (!backendUrl) {
    return Promise.reject(new Error('Set BACKEND_URL in the frontend environment to connect to the backend.'))
  }
  const url = import.meta.env.DEV ? `/api${path}` : `${backendUrl}${path}`
  return fetch(url, init)
}
