import { useState } from 'react'

import SalesReport from '../components/SalesReport'
import CategoryTabs from '../components/inventory/CategoryTabs'
import InventoryHistory from '../components/inventory/InventoryHistory'
import InventoryTable from '../components/inventory/InventoryTable'
import { useInventory } from '../hooks/useInventory'
import { inventoryCategories } from '../types'
import type { GoogleProfile, InventoryItem } from '../types'

type ManagerScreenProps = { profile: GoogleProfile | null }

/**
 * Manager workspace for inventory and sales.
 *
 * Switches between the inventory view, where the manager browses storage categories, reviews stock and
 * restock forecasts, restocks items inline, and views item history, and the sales report view.
 * Reports loading, empty, and error states in context.
 *
 * @component
 * @category Screens
 * @param {Object} props - Component props.
 * @param {GoogleProfile | null} props.profile - Signed-in manager; their email identifies the account.
 * @returns {JSX.Element} The manager inventory or sales report view.
 */
export default function ManagerScreen({ profile }: ManagerScreenProps) {
  const [view, setView] = useState<'inventory' | 'sales'>('inventory')
  const inventory = useInventory()
  const categoryLabel = inventoryCategories.find((entry) => entry.id === inventory.category)?.label

  /**
   * Opens inline restocking for an item and clears previous form and status messages.
   *
   * @param {string} name - Name of the inventory item to restock.
   */
  const handleEdit = (name: string) => {
    inventory.setEditingItem(name)
    inventory.setRestockQuantity('')
    inventory.setError('')
    inventory.setStatusMessage('')
  }

  /**
   * Closes inline restocking without saving and clears the form and status messages.
   */
  const handleCancel = () => {
    inventory.setEditingItem(null)
    inventory.setRestockQuantity('')
    inventory.setError('')
    inventory.setStatusMessage('')
  }

  /**
   * Saves the entered restock quantity for an item.
   *
   * @param {InventoryItem} item - Inventory item being restocked.
   */
  const handleSave = (item: InventoryItem) => {
    void inventory.saveRestock(item)
  }

  return (
    <main className="manager-page">
      <div className="manager-heading">
        <div>
          <div className="eyebrow">Panda Express</div>
          <h1 tabIndex={-1}>{view === 'inventory' ? "What's in stock" : 'Sales report'}</h1>
          <p className="muted">Manage your store and track sales performance.</p>
        </div>
        <div className="manager-user">
          <span className="avatar" aria-hidden="true">{profile?.email.slice(0, 1).toUpperCase()}</span>
          <span>{profile?.email}</span>
        </div>
      </div>
      <nav className="manager-navigation" aria-label="Manager sections">
        <button
          className={view === 'inventory' ? 'manager-navigation-active' : ''}
          type="button"
          aria-pressed={view === 'inventory'}
          onClick={() => setView('inventory')}
        >
          Inventory
        </button>
        <button
          className={view === 'sales' ? 'manager-navigation-active' : ''}
          type="button"
          aria-pressed={view === 'sales'}
          onClick={() => setView('sales')}
        >
          Sales report
        </button>
      </nav>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        Showing {view === 'inventory' ? 'inventory' : 'sales report'}.
      </span>
      {view === 'inventory' ? (
      <>
      <section className="inventory-section">
        <div className="inventory-header">
          <div>
            <h2>{categoryLabel} in stock</h2>
            <p className="muted">See what's on hand and what needs a refill.</p>
          </div>
        </div>
        <CategoryTabs category={inventory.category} onSelect={inventory.selectCategory} />
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {categoryLabel} inventory: {inventory.loading
            ? 'loading'
            : inventory.error
              ? 'could not be loaded'
              : `${inventory.items.length} items loaded`}.
        </span>
        <p className="sr-only" role="status">{inventory.statusMessage}</p>
        {inventory.loading && <p className="muted" role="status">Checking what's in stock…</p>}
        {inventory.error && <p className="error-message" role="alert">{inventory.error}</p>}
        {!inventory.loading && (
          <InventoryTable
            items={inventory.items}
            forecasts={inventory.forecasts}
            category={inventory.category}
            editingItem={inventory.editingItem}
            restockQuantity={inventory.restockQuantity}
            restocking={inventory.restocking}
            onEdit={handleEdit}
            onQuantityChange={inventory.setRestockQuantity}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        )}
        {!inventory.loading && !inventory.error && (
          <InventoryHistory items={inventory.items} category={inventory.category} />
        )}
      </section>
      <p className="manager-foot">Anything marked Restock needs more.</p>
      </>
      ) : <SalesReport />}
    </main>
  )
}
