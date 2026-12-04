import { useEffect, useState } from 'react'

import { fetchDaysUntilRestock, fetchInventoryItems, restockItem } from '../api/inventory'
import type { InventoryCategory, InventoryItem } from '../types'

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

  const selectCategory = (nextCategory: InventoryCategory) => {
    setCategory(nextCategory)
    setItems([])
    setForecasts({})
    setEditingItem(null)
    setRestockQuantity('')
    setError('')
    setStatusMessage('')
  }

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
