import { useEffect, useState } from 'react'

import { fetchDaysUntilRestock, fetchInventoryItems, restockItem } from '../api/inventory'
import type { InventoryCategory, InventoryItem } from '../types'

/**
 * Manages manager inventory state for the selected storage category.
 *
 * Loads inventory items and restock forecasts whenever the category changes, and exposes the inline
 * restock workflow. Loading is derived per category, so switching categories reports loading until the
 * new category's data arrives.
 *
 * @category Inventory hooks
 * @returns {Object} Inventory state and actions.
 * @returns {InventoryItem[]} return.items - Items in the selected category.
 * @returns {Record<string, number>} return.forecasts - Days until restock keyed by item name. Negative values
 *   mean no forecast is available; utensils have no forecast.
 * @returns {InventoryCategory} return.category - Currently selected storage category.
 * @returns {Function} return.selectCategory - Switches category and clears
 *   editing and message state.
 * @returns {string | null} return.editingItem - Name of the item being restocked, or `null`.
 * @returns {Function} return.setEditingItem - Starts or ends inline restocking for an item.
 * @returns {string} return.restockQuantity - Quantity entered in the restock form.
 * @returns {Function} return.setRestockQuantity - Updates the restock form quantity.
 * @returns {boolean} return.restocking - Whether a restock request is in progress.
 * @returns {Function} return.saveRestock - Validates and saves the entered
 *   quantity for an item, then refreshes inventory and forecasts.
 * @returns {boolean} return.loading - Whether the selected category is still loading.
 * @returns {string} return.error - User-facing error message; empty when there is no error.
 * @returns {Function} return.setError - Replaces the current error message.
 * @returns {string} return.statusMessage - User-facing success message; empty when there is none.
 * @returns {Function} return.setStatusMessage - Replaces the current success message.
 * @example
 * const inventory = useInventory()
 * inventory.selectCategory('PANTRY')
 */
export function useInventory() {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [forecasts, setForecasts] = useState<Record<string, number>>({})
  const [category, setCategory] = useState<InventoryCategory>('FREEZER')
  const [loadedCategory, setLoadedCategory] = useState<InventoryCategory | null>(null)
  const [editingItem, setEditingItem] = useState<string | null>(null)
  const [restockQuantity, setRestockQuantity] = useState('')
  const [restocking, setRestocking] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const loading = loadedCategory !== category

  useEffect(() => {
    let active = true

    Promise.all([
      fetchInventoryItems(category),
      category === 'UTENSILS'
        ? Promise.resolve<Record<string, number>>({})
        : fetchDaysUntilRestock(category),
    ])
      .then(([data, forecastData]) => {
        if (!active) return
        setItems(data)
        setForecasts(forecastData)
        setError('')
      })
      .catch((cause: unknown) => {
        if (!active) return
        setError(cause instanceof Error ? cause.message : 'Inventory could not be loaded.')
      })
      .finally(() => {
        if (active) setLoadedCategory(category)
      })

    return () => {
      active = false
    }
  }, [category])

  /**
   * Switches the visible storage category and clears editing, form, and message state.
   *
   * @param {InventoryCategory} nextCategory - Storage category to show.
   */
  const selectCategory = (nextCategory: InventoryCategory) => {
    setCategory(nextCategory)
    setItems([])
    setForecasts({})
    setEditingItem(null)
    setRestockQuantity('')
    setError('')
    setStatusMessage('')
  }

  /**
   * Adds the entered quantity to an item and refreshes inventory and forecasts.
   *
   * Rejects non-positive or fractional quantities with an error message instead of saving. On success,
   * closes the restock form and reports how much was added.
   *
   * @param {InventoryItem} item - Inventory item to restock.
   * @returns {Promise<void>} Resolves when saving has finished, successfully or not.
   */
  const saveRestock = async (item: InventoryItem) => {
    const quantity = Number(restockQuantity)
    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError('Enter a whole number greater than zero.')
      return
    }

    setRestocking(true)
    setError('')
    setStatusMessage('')
    try {
      await restockItem(item.name, quantity, category === 'UTENSILS')
      const [updatedItems, forecastData] = await Promise.all([
        fetchInventoryItems(category),
        category === 'UTENSILS'
          ? Promise.resolve<Record<string, number>>({})
          : fetchDaysUntilRestock(category),
      ])
      setItems(updatedItems)
      setForecasts(forecastData)
      setEditingItem(null)
      setRestockQuantity('')
      setStatusMessage(`${quantity} added to ${item.name}.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The item could not be restocked.')
    } finally {
      setRestocking(false)
    }
  }

  return {
    items,
    forecasts,
    category,
    selectCategory,
    editingItem,
    setEditingItem,
    restockQuantity,
    setRestockQuantity,
    restocking,
    saveRestock,
    loading,
    error,
    setError,
    statusMessage,
    setStatusMessage,
  }
}
