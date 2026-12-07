import { useEffect, useRef, type FormEvent } from 'react'

import type { InventoryCategory, InventoryItem } from '../../types'

type InventoryTableProps = {
  items: InventoryItem[]
  forecasts: Record<string, number>
  category: InventoryCategory
  editingItem: string | null
  restockQuantity: string
  restocking: boolean
  onEdit: (name: string) => void
  onQuantityChange: (quantity: string) => void
  onSave: (item: InventoryItem) => void
  onCancel: () => void
}

type RestockFormProps = {
  item: InventoryItem
  category: InventoryCategory
  quantity: string
  restocking: boolean
  onQuantityChange: (quantity: string) => void
  onSave: (item: InventoryItem) => void
  onCancel: () => void
}

type InventoryRowProps = {
  item: InventoryItem
  daysUntilRestock: number | undefined
  category: InventoryCategory
  editingItem: string | null
  restockQuantity: string
  restocking: boolean
  onEdit: (name: string) => void
  onQuantityChange: (quantity: string) => void
  onSave: (item: InventoryItem) => void
  onCancel: () => void
}

/**
 * Returns the short label for an inventory unit.
 *
 * @private
 * @param {string | undefined} unit - Unit reported by the backend, if any.
 * @param {InventoryCategory} category - Storage category that holds the item.
 * @returns {string} A short unit label such as `kg`, `L`, or `ea`.
 */
function displayUnit(unit: string | undefined, category: InventoryCategory) {
  if (category === 'UTENSILS') return 'ea'

  switch (unit?.toUpperCase()) {
    case 'KILOGRAMS':
      return 'kg'
    case 'LITERS':
      return 'L'
    case 'ITEMS':
      return 'ea'
    default:
      return unit ?? ''
  }
}

/**
 * Classifies an item's stock level for display.
 *
 * @private
 * @param {InventoryItem} item - Inventory item to classify.
 * @returns {{ className: string, label: string }} The status style modifier and its text label.
 */
function inventoryStatus(item: InventoryItem) {
  if (item.quantity === undefined) {
    return { className: 'status-unavailable', label: 'Count unavailable' }
  }
  if (item.quantity <= item.restockThreshold) {
    return { className: 'status-low', label: 'Restock' }
  }
  return { className: 'status-ok', label: 'In stock' }
}

/**
 * Builds the HTML id used to label an item's restock input.
 *
 * @private
 * @param {InventoryCategory} category - Storage category of the item.
 * @param {string} itemName - Inventory item name.
 * @returns {string} A unique, kebab-case input id.
 */
function restockInputId(category: InventoryCategory, itemName: string) {
  return `restock-${category}-${itemName}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-')
}

/**
 * Inline form for adding stock to an inventory item.
 *
 * Focuses the quantity input when it opens. The quantity is required, and save and cancel are disabled
 * while a restock is being saved.
 *
 * @private
 * @component
 * @param {RestockFormProps} props - Component props.
 * @param {InventoryItem} props.item - Item being restocked.
 * @param {InventoryCategory} props.category - Storage category of the item.
 * @param {string} props.quantity - Quantity entered by the manager.
 * @param {boolean} props.restocking - Whether a restock request is in progress.
 * @param {Function} props.onQuantityChange - Updates the entered quantity.
 * @param {Function} props.onSave - Saves the entered quantity.
 * @param {Function} props.onCancel - Closes the form without saving.
 * @returns {JSX.Element} The restock form.
 */
function RestockForm({
  item,
  category,
  quantity,
  restocking,
  onQuantityChange,
  onSave,
  onCancel,
}: RestockFormProps) {
  const inputId = restockInputId(category, item.name)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  /**
   * Submits the entered quantity for saving.
   *
   * @param {FormEvent<HTMLFormElement>} event - Submit event from the restock form.
   */
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave(item)
  }

  return (
    <form className="restock-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor={inputId}>
        Amount to add to {item.name}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="number"
        min="1"
        step="1"
        value={quantity}
        placeholder="Qty"
        required
        onChange={(event) => onQuantityChange(event.target.value)}
      />
      <button
        className="small-action save-action"
        type="submit"
        disabled={restocking}
        aria-label={`Save restock for ${item.name}`}
      >
        {restocking ? 'Saving…' : 'Save'}
      </button>
      <button
        className="small-action cancel-action"
        type="button"
        disabled={restocking}
        aria-label={`Cancel restock for ${item.name}`}
        onClick={onCancel}
      >
        Cancel
      </button>
    </form>
  )
}

/**
 * One inventory table row with stock, threshold, status, and forecast details.
 *
 * Shows the inline restock form while the row is being edited and returns focus to the Add button when
 * editing ends.
 *
 * @private
 * @component
 * @param {InventoryRowProps} props - Component props.
 * @param {InventoryItem} props.item - Inventory item shown by the row.
 * @param {number | undefined} props.daysUntilRestock - Predicted days until restock, if available.
 * @param {InventoryCategory} props.category - Storage category of the item.
 * @param {string | null} props.editingItem - Name of the item being restocked, or `null`.
 * @param {string} props.restockQuantity - Quantity entered in the restock form.
 * @param {boolean} props.restocking - Whether a restock request is in progress.
 * @param {Function} props.onEdit - Opens restocking for an item.
 * @param {Function} props.onQuantityChange - Updates the entered quantity.
 * @param {Function} props.onSave - Saves the entered quantity.
 * @param {Function} props.onCancel - Closes the restock form without saving.
 * @returns {JSX.Element} The inventory table row.
 */
function InventoryRow({
  item,
  daysUntilRestock,
  category,
  editingItem,
  restockQuantity,
  restocking,
  onEdit,
  onQuantityChange,
  onSave,
  onCancel,
}: InventoryRowProps) {
  const unit = displayUnit(item.unit, category)
  const status = inventoryStatus(item)
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const wasEditing = useRef(false)
  const isEditing = editingItem === item.name

  useEffect(() => {
    if (wasEditing.current && !isEditing) {
      addButtonRef.current?.focus()
    }
    wasEditing.current = isEditing
  }, [isEditing])

  return (
    <tr>
      <td className="item-name">{item.name}</td>
      <td>
        <div className="quantity-cell">
          <span className="amount">
            {item.quantity ?? '—'} {unit && <span>{unit}</span>}
          </span>
          {isEditing ? (
            <RestockForm
              item={item}
              category={category}
              quantity={restockQuantity}
              restocking={restocking}
              onQuantityChange={onQuantityChange}
              onSave={onSave}
              onCancel={onCancel}
            />
          ) : (
            <button
              ref={addButtonRef}
              className="edit-action"
              type="button"
              aria-label={`Add stock for ${item.name}`}
              onClick={() => onEdit(item.name)}
            >
              Add
            </button>
          )}
        </div>
      </td>
      <td className="amount">{item.restockThreshold} {unit && <span>{unit}</span>}</td>
      <td><span className={`status ${status.className}`}>{status.label}</span></td>
      {category !== 'UTENSILS' && <td className="forecast-cell">
        {daysUntilRestock === undefined
            ? '—'
            : daysUntilRestock < 0
              ? 'No sales in last 7 days'
              : daysUntilRestock === 0
                ? <span className="forecast-now">Restock now</span>
                : <span>~{daysUntilRestock} {daysUntilRestock === 1 ? 'day' : 'days'}</span>}
      </td>}
    </tr>
  )
}

/**
 * Inventory table for the selected storage category.
 *
 * Lists each item's on-hand amount, restock threshold, and status, plus the predicted days until
 * restock for food and supply categories. Managers can restock an item inline. Utensils omit the
 * forecast column, and an empty table reports that no items were found.
 *
 * @component
 * @category Inventory components
 * @param {Object} props - Component props.
 * @param {InventoryItem[]} props.items - Items in the selected category.
 * @param {Record<string, number>} props.forecasts - Days until restock keyed by item name.
 * @param {InventoryCategory} props.category - Storage category currently displayed.
 * @param {string | null} props.editingItem - Name of the item being restocked, or `null`.
 * @param {string} props.restockQuantity - Quantity entered in the restock form.
 * @param {boolean} props.restocking - Whether a restock request is in progress.
 * @param {Function} props.onEdit - Opens restocking for an item.
 * @param {Function} props.onQuantityChange - Updates the entered quantity.
 * @param {Function} props.onSave - Saves the entered quantity.
 * @param {Function} props.onCancel - Closes the restock form without saving.
 * @returns {JSX.Element} The inventory table.
 */
export default function InventoryTable({
  items,
  forecasts,
  category,
  editingItem,
  restockQuantity,
  restocking,
  onEdit,
  onQuantityChange,
  onSave,
  onCancel,
}: InventoryTableProps) {
  const showForecast = category !== 'UTENSILS'

  return (
    <div
      className="table-wrap"
      tabIndex={0}
      role="region"
      aria-label={`${category.toLowerCase()} inventory table`}
    >
      {restocking && (
        <span className="sr-only" role="status">Saving restock for {editingItem}.</span>
      )}
      <table>
        <caption className="sr-only">
          Inventory quantities, restock thresholds, status{showForecast ? ', and forecast' : ''} for {category.toLowerCase()}.
        </caption>
        <thead>
          <tr>
            <th scope="col">Inventory item</th>
            <th scope="col">Amount on hand</th>
            <th scope="col">Restock threshold</th>
            <th scope="col">Status</th>
            {showForecast && <th scope="col">Restock forecast</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <InventoryRow
              key={item.name}
              item={item}
              daysUntilRestock={forecasts[item.name]}
              category={category}
              editingItem={editingItem}
              restockQuantity={restockQuantity}
              restocking={restocking}
              onEdit={onEdit}
              onQuantityChange={onQuantityChange}
              onSave={onSave}
              onCancel={onCancel}
            />
          ))}
        </tbody>
      </table>
      {items.length === 0 && <p className="empty-state" role="status">No inventory items found.</p>}
    </div>
  )
}
