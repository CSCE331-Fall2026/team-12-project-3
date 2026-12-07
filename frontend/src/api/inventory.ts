import type { InventoryCategory, InventoryItem } from '../types'
import { apiFetch } from './client'

/**
 * Loads the inventory items stored in one area of the restaurant.
 *
 * @category Inventory API
 * @param {InventoryCategory} category - Storage area to load: freezer, refrigerator, pantry, or utensils.
 * @returns {Promise<InventoryItem[]>} Items with their on-hand amount, unit, and restock threshold.
 *   An item's `quantity` is omitted when no count is available.
 * @throws {Error} When inventory cannot be loaded; the message is suitable for display to the manager.
 * @example
 * const freezerItems = await fetchInventoryItems('FREEZER')
 */
export async function fetchInventoryItems(category: InventoryCategory): Promise<InventoryItem[]> {
  const response = await apiFetch('/manager/ingredients', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ location: category }),
  })
  if (!response.ok) {
    const detail = (await response.text()).trim()
    throw new Error(detail || 'Inventory could not be loaded. Check that the backend is running.')
  }
  return response.json() as Promise<InventoryItem[]>
}

/**
 * Loads the predicted days until each item in a category needs restocking.
 *
 * Forecasts are available for food and supply categories. Utensils do not have a consumption forecast.
 *
 * @category Inventory API
 * @param {Exclude<InventoryCategory, 'UTENSILS'>} category - Storage area to forecast: freezer, refrigerator,
 *   or pantry.
 * @returns {Promise<Record<string, number>>} Days until restock keyed by item name. A negative value means the
 *   item had no recent sales and no forecast can be made; `0` means the item needs restocking now.
 * @throws {Error} When the forecast cannot be loaded; the message is suitable for display to the manager.
 */
export async function fetchDaysUntilRestock(
  category: Exclude<InventoryCategory, 'UTENSILS'>,
): Promise<Record<string, number>> {
  const response = await apiFetch('/manager/predictiverestocking', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ location: category }),
  })
  if (!response.ok) {
    const detail = (await response.text()).trim()
    throw new Error(detail || 'Restock forecast could not be loaded.')
  }
  return response.json() as Promise<Record<string, number>>
}

export type InventorySnapshot = { date: string; quantity: number }

/**
 * Loads recorded stock counts for one item over a date range.
 *
 * Snapshots are captured when inventory changes, so dates without activity have no entry.
 *
 * @category Inventory API
 * @param {string} item - Exact inventory item name.
 * @param {InventoryCategory} category - Storage area that holds the item.
 * @param {string} startDate - First day of the range in `YYYY-MM-DD` format, inclusive.
 * @param {string} endDate - Last day of the range in `YYYY-MM-DD` format, inclusive.
 * @returns {Promise<InventorySnapshot[]>} Recorded counts, ordered by date.
 * @throws {Error} When the history cannot be loaded; the message is suitable for display to the manager.
 * @example
 * const history = await fetchInventoryHistory('Chicken', 'FREEZER', '2026-11-01', '2026-11-30')
 */
export async function fetchInventoryHistory(
  item: string,
  category: InventoryCategory,
  startDate: string,
  endDate: string,
): Promise<InventorySnapshot[]> {
  const query = new URLSearchParams({ item, category, startDate, endDate })
  const response = await apiFetch(`/manager/inventoryhistory?${query}`)
  if (!response.ok) {
    const detail = (await response.text()).trim()
    throw new Error(detail || 'Inventory history could not be loaded.')
  }
  return response.json() as Promise<InventorySnapshot[]>
}

/**
 * Adds stock to an inventory item.
 *
 * @category Inventory API
 * @param {string} name - Exact inventory item name.
 * @param {number} quantity - Whole number of units to add; must be greater than zero.
 * @param {boolean} isUtensil - Whether the item belongs to the utensils category, which is stocked differently.
 * @returns {Promise<void>} Resolves when the new stock has been saved.
 * @throws {Error} When the item cannot be restocked; the message is suitable for display to the manager.
 * @example
 * await restockItem('Chicken', 40, false)
 */
export async function restockItem(name: string, quantity: number, isUtensil: boolean) {
  const response = await apiFetch('/manager/restock/', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, quantity, isUtensil }),
  })
  if (!response.ok) {
    const detail = (await response.text()).trim()
    throw new Error(detail || 'The item could not be restocked.')
  }
}
