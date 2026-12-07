import { inventoryCategories } from '../../types'
import type { InventoryCategory } from '../../types'

type CategoryTabsProps = {
  category: InventoryCategory
  onSelect: (category: InventoryCategory) => void
}

/**
 * Category navigation for manager inventory.
 *
 * Shows Freezer, Refrigerator, Pantry, and Utensils. The active category is announced through
 * `aria-pressed`.
 *
 * @component
 * @category Inventory components
 * @param {Object} props - Component props.
 * @param {InventoryCategory} props.category - Storage category currently displayed.
 * @param {Function} props.onSelect - Called when the manager chooses a category.
 * @returns {JSX.Element} The inventory category tabs.
 */
export default function CategoryTabs({ category, onSelect }: CategoryTabsProps) {
  return (
    <nav className="category-tabs" aria-label="Inventory categories">
      {inventoryCategories.map((entry) => {
        const isActive = category === entry.id
        return (
          <button
            key={entry.id}
            className={`category-tab ${isActive ? 'category-tab-active' : ''}`}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(entry.id)}
          >
            {entry.label}
          </button>
        )
      })}
    </nav>
  )
}
