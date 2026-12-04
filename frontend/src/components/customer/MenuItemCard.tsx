import { menuCategoryArt } from '../../types'
import type { MenuItem } from '../../types'
import { translate, translateMenuItemName, translateMenuItemSize, useLanguage } from '../../i18n'

type MenuItemCardProps = {
  items: MenuItem[]
  quantities: Record<number, number>
  onChange: (item: MenuItem, quantity: number) => void
}

const sizeOrder = ['SMALL', 'MEDIUM', 'LARGE']

function variantRank(size: string) {
  return sizeOrder.indexOf(size.toUpperCase())
}

export default function MenuItemCard({ items, quantities, onChange }: MenuItemCardProps) {
  const language = useLanguage()
  const variants = [...items].sort((a, b) => variantRank(a.size) - variantRank(b.size))
  const item = variants[0]
  const totalQuantity = variants.reduce(
    (total, variant) => total + (quantities[variant.id] ?? 0),
    0,
  )
  const totalPrice = variants.reduce(
    (total, variant) => total + variant.price * (quantities[variant.id] ?? 0),
    0,
  )

  if (!item) return null
  const itemName = translateMenuItemName(item.name, language)

  return (
    <article className="customer-item-card">
      <div className="customer-item-art">
        {item.imageURL ? (
          <img src={item.imageURL} alt="" />
        ) : (
          <span aria-hidden="true">{menuCategoryArt[item.category] ?? '🥡'}</span>
        )}
        {!item.available && <span className="customer-unavailable">{translate(language, 'unavailable')}</span>}
      </div>
      <div className="customer-item-details">
        <h3 className="customer-item-title">{itemName}</h3>
        <p className="customer-item-description">{translate(language, 'chooseQuantities')}</p>
        <div className="customer-size-rows">
          {variants.map((variant) => {
            const quantity = quantities[variant.id] ?? 0
            const sizeLabel = translateMenuItemSize(variant.size, language)
            const label = `${sizeLabel} ${itemName}`
            return (
              <div className="customer-size-row" key={variant.id}>
                <div className="customer-size-info">
                  <strong>{sizeLabel}</strong>
                  <span>${variant.price.toFixed(2)} {translate(language, 'each')}</span>
                </div>
                <div className="customer-quantity" role="group" aria-label={`${label} ${translate(language, 'quantity')}`}>
                  <button
                    type="button"
                    aria-label={`${translate(language, 'removeOne')} ${label}`}
                    disabled={!quantity}
                    onClick={() => onChange(variant, quantity - 1)}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    aria-label={`${translate(language, 'addOne')} ${label}`}
                    disabled={!variant.available}
                    onClick={() => onChange(variant, quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            )
          })}
        </div>
        <div className="customer-item-total">
          <span>{totalQuantity} {totalQuantity === 1 ? translate(language, 'portion') : translate(language, 'portions')} {translate(language, 'total')}</span>
          <strong>${totalPrice.toFixed(2)}</strong>
        </div>
      </div>
    </article>
  )
}
