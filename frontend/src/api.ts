export type SalesReportData = Record<string, Record<string, number>>

const backendUrl = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, '')

/**
 * Sends an HTTP request to the Panda Express backend API.
 *
 * The backend base URL is configured through the frontend environment.
 *
 * @category API client
 * @param {string} path - API path beginning with `/`, relative to the backend root.
 * @param {RequestInit} [init] - Optional request options such as method, headers, and body.
 * @returns {Promise<Response>} The raw backend response.
 * @throws {Error} When the backend base URL is not configured; the returned promise rejects.
 */
export function apiFetch(path: string, init?: RequestInit) {
  if (!backendUrl) {
    return Promise.reject(new Error('Set BACKEND_URL in the frontend environment to connect to the backend.'))
  }
  const url = import.meta.env.DEV ? `/api${path}` : `${backendUrl}${path}`
  return fetch(url, init)
}

/**
 * Loads aggregated sales revenue for a date range.
 *
 * @category Sales report API
 * @param {string} startDate - First day of the range in `YYYY-MM-DD` format, inclusive.
 * @param {string} endDate - Last day of the range in `YYYY-MM-DD` format, inclusive.
 * @returns {Promise<SalesReportData>} Revenue keyed by sale date, then by menu item name.
 *   Days without sales are absent from the result. Amounts are in US dollars.
 * @throws {Error} When the request fails or the backend returns an error message.
 * @example
 * const report = await fetchSalesReport('2026-11-01', '2026-11-07')
 * const firstDayRevenue = Object.values(report['2026-11-01'] ?? {}).reduce((a, b) => a + b, 0)
 */
export async function fetchSalesReport(startDate: string, endDate: string): Promise<SalesReportData> {
  const response = await apiFetch('/manager/salesreport', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      start: `${startDate}T00:00:00`,
      end: `${endDate}T23:59:59`,
    }),
  })
  if (!response.ok) {
    const detail = (await response.text()).trim()
    throw new Error(detail || 'Sales report could not be loaded.')
  }
  return response.json() as Promise<SalesReportData>
}
