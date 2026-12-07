import { customerMenuCategories } from '../../types'
import type { MenuCategory } from '../../types'
import { translate, useLanguage } from '../../i18n'

const categoryKeys = { POPULAR: 'popular', ENTREE: 'entrees', SIDE: 'sides', APPETIZER: 'appetizers', DRINK: 'drinks' } as const

type CategoryTabsProps = {
  category: MenuCategory
  onSelect: (category: MenuCategory) => void
}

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
