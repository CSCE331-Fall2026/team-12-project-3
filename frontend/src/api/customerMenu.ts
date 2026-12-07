import type { CustomerPaymentMethod, MenuCategory, MenuItem } from '../types'
import { apiFetch } from './client'

const categoryValues: Record<Exclude<MenuCategory, 'POPULAR'>, string> = {
  ENTREE: 'ENTREE',
  SIDE: 'SIDE',
  APPETIZER: 'APPETIZER',
  DRINK: 'DRINK',
}

/**
 * Extracts a human-readable error description from a failed response.
 *
 * @private
 * @param {Response} response - Failed HTTP response.
 * @returns {Promise<string>} A plain-language detail, or an empty string when the response has none.
 */
async function responseDetail(response: Response) {
  const body = (await response.text()).trim()
  if (!body) return ''

  try {
    const parsed: unknown = JSON.parse(body)
    if (parsed && typeof parsed === 'object') {
      const record = parsed as Record<string, unknown>
      const details = Array.isArray(record.details)
        ? record.details
            .map((detail) => typeof detail === 'string' ? detail : JSON.stringify(detail))
            .join('; ')
        : ''
      const message = [record.message, record.title, details].find(
        (value) => typeof value === 'string' && value.trim(),
      )
      if (typeof message === 'string') return message.trim()
    }
  } catch {
    // Plain text error responses are common in the development backend.
  }

  return body.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400)
}

/**
 * Reports whether an error message is too generic to show to a customer.
 *
 * @private
 * @param {string} detail - Error detail returned by the backend.
 * @returns {boolean} `true` when the detail adds no useful cause.
 */
function isGenericServerMessage(detail: string) {
  return /^(server error|internal server error|internal server error\.)$/i.test(detail.trim())
}

/**
 * Sends a customer menu or order request and normalizes connectivity failures.
 *
 * @private
 * @param {string} path - API path for the request.
 * @param {RequestInit | undefined} init - Request options.
 * @param {string} action - Customer-facing description of the work being attempted.
 * @returns {Promise<Response>} The backend response.
 * @throws {Error} When the backend cannot be reached, with guidance to check the connection and retry.
 */
async function request(
  path: string,
  init: RequestInit | undefined,
  action: string,
) {
  try {
    return await apiFetch(path, init)
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `Could not connect to the ordering server while ${action}. ` +
          'Check that the backend is running, then try again.',
        { cause: error },
      )
    }
    throw error
  }
}

/**
 * Throws an error that explains why a menu or order request failed.
 *
 * @private
 * @param {Response} response - Failed HTTP response.
 * @param {'loading the menu' | 'placing your order'} action - Work that the failed request was performing.
 * @returns {Promise<never>} This function does not return.
 * @throws {Error} Always, with a message suitable for display to the customer.
 */
async function throwHttpError(
  response: Response,
  action: 'loading the menu' | 'placing your order',
): Promise<never> {
  const detail = await responseDetail(response)
  const loadingMenu = action === 'loading the menu'

  if (response.status >= 500 && isGenericServerMessage(detail)) {
    if (loadingMenu) {
      throw new Error(
        `The menu server encountered an unexpected problem (HTTP ${response.status}) ` +
          'and did not return a specific cause. Refresh the page to try again. ' +
          'If this continues, check the backend logs.',
      )
    }
    throw new Error(
      `The server encountered an unexpected problem while ${action} (HTTP ${response.status}) ` +
        'and did not return a specific cause. Your order is still in the cart. ' +
        'Please try again; if this keeps happening, check the backend logs.',
    )
  }

  const requestLabel = action === 'loading the menu' ? 'load the menu' : 'place your order'
  if (detail) {
    throw new Error(`Could not ${requestLabel} (HTTP ${response.status}): ${detail}`)
  }

  if (response.status >= 500) {
    if (loadingMenu) {
      throw new Error(
        `The menu server encountered an unexpected problem (HTTP ${response.status}) ` +
          'but returned no details. Refresh the page to try again. ' +
          'If this continues, check the backend logs.',
      )
    }
    throw new Error(
      `The server encountered an unexpected problem while ${action} (HTTP ${response.status}) ` +
        'and returned no details. Your order is still in the cart. ' +
        'Please try again; if this keeps happening, check the backend logs.',
    )
  }

  throw new Error(
    `${action[0].toUpperCase()}${action.slice(1)} failed (HTTP ${response.status}). ` +
      'Please try again.',
  )
}

/**
 * Validates a menu response and returns its items.
 *
 * @private
 * @param {Response} response - Response from a menu request.
 * @returns {Promise<MenuItem[]>} Menu items returned by the backend.
 * @throws {Error} When the response is not successful.
 */
async function readMenuResponse(response: Response): Promise<MenuItem[]> {
  if (!response.ok) {
    await throwHttpError(response, 'loading the menu')
  }
  return response.json() as Promise<MenuItem[]>
}

/**
 * Loads the featured menu items shown on the Popular tab.
 *
 * @category Customer menu API
 * @returns {Promise<MenuItem[]>} Featured menu items, including size variants and availability.
 * @throws {Error} When the menu cannot be loaded; the message is suitable for display to the customer.
 * @example
 * const popularItems = await fetchPopularItems()
 */
export async function fetchPopularItems() {
  return readMenuResponse(await request('/customer/menuitems', undefined, 'loading the menu'))
}

/**
 * Loads the menu items in one category.
 *
 * @category Customer menu API
 * @param {Exclude<MenuCategory, 'POPULAR'>} category - Category to load: entree, side, appetizer, or drink.
 * @returns {Promise<MenuItem[]>} Items in the requested category, including size variants.
 * @throws {Error} When the category cannot be loaded; the message is suitable for display to the customer.
 * @example
 * const drinks = await fetchCategoryItems('DRINK')
 */
export async function fetchCategoryItems(category: Exclude<MenuCategory, 'POPULAR'>) {
  return readMenuResponse(
    await request(
      '/customer/menuitems',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: categoryValues[category] }),
      },
      'loading the menu',
    ),
  )
}

/**
 * Submits a customer order for preparation.
 *
 * The caller owns the cart: if submission fails, the order has not been placed and the cart can be retried.
 *
 * @category Customer menu API
 * @param {Record<string, number>} items - Quantity per menu item ID; keys are item IDs as strings.
 * @param {CustomerPaymentMethod} method - Payment method selected by the customer.
 * @param {number} price - Final order total in US dollars, including tip.
 * @returns {Promise<void>} Resolves when the backend accepts the order.
 * @throws {Error} When the order cannot be submitted; the message is suitable for display to the customer.
 * @example
 * await placeCustomerOrder({ '12': 2, '18': 1 }, 'CREDIT_CARD', 24.75)
 */
export async function placeCustomerOrder(
  items: Record<string, number>,
  method: CustomerPaymentMethod,
  price: number,
) {
  const response = await request(
    '/customer/order',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, method, price }),
    },
    'placing your order',
  )
  if (!response.ok) {
    await throwHttpError(response, 'placing your order')
  }
}
