import { customerMenuCategories } from '../../types'
import type { MenuCategory } from '../../types'
import { translate, useLanguage } from '../../i18n'

const categoryKeys = { POPULAR: 'popular', ENTREE: 'entrees', SIDE: 'sides', APPETIZER: 'appetizers', DRINK: 'drinks' } as const

type CategoryTabsProps = {
  category: MenuCategory
  onSelect: (category: MenuCategory) => void
}

/**
 * Category navigation for the customer menu.
 *
 * Shows Popular, Entrees, Sides, Appetizers, and Drinks, translated into the selected language.
 * The active category is announced through `aria-pressed`.
 *
 * @component
 * @category Customer components
 * @param {Object} props - Component props.
 * @param {MenuCategory} props.category - Category currently displayed.
 * @param {Function} props.onSelect - Called when the customer chooses a category.
 * @returns {JSX.Element} The menu category tabs.
 */
export default function CategoryTabs({ category, onSelect }: CategoryTabsProps) {
  const language = useLanguage()
  return (
    <nav className="customer-tabs" aria-label={translate(language, 'menuCategories')}>
      {customerMenuCategories.map((entry) => {
        const isActive = category === entry.id
        return (
          <button
            key={entry.id}
            className={`customer-tab ${isActive ? 'customer-tab-active' : ''}`}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(entry.id)}
          >
            {translate(language, categoryKeys[entry.id])}
          </button>
        )
      })}
    </nav>
  )
}
