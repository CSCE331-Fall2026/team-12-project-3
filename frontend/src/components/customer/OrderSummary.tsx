import type { MenuItem } from '../../types'
import { translate, translateMenuItemName, translateMenuItemSize, useLanguage } from '../../i18n'

export type CartLine = { item: MenuItem; quantity: number }

type OrderSummaryProps = {
  lines: CartLine[]
  subtotal: number
  onCheckout: () => void
  mobile?: boolean
}

function formatCurrency(value: number) {
  return `$${value.toFixed(2)}`
}

export default function OrderSummary({
  lines,
  subtotal,
  onCheckout,
  mobile = false,
}: OrderSummaryProps) {
  const language = useLanguage()
  const itemCount = lines.reduce((total, line) => total + line.quantity, 0)
  const countLabel = itemCount === 1 ? translate(language, 'item') : translate(language, 'items')

  return (
    <aside
      className={`customer-order-summary ${mobile ? 'customer-order-summary-mobile' : ''}`}
      aria-label={translate(language, 'currentOrder')}
    >
      {mobile ? (
        <>
          <div className="customer-mobile-total">
            <strong aria-live="polite" aria-atomic="true">
              {itemCount} {countLabel}
            </strong>
            <span>{translate(language, 'subtotal')} <b>{formatCurrency(subtotal)}</b></span>
          </div>
          <button
            className="customer-primary-button"
            type="button"
            disabled={!itemCount}
            onClick={onCheckout}
          >
            {translate(language, 'viewOrder')} <span aria-hidden="true">→</span>
          </button>
        </>
      ) : (
        <>
          <div className="customer-summary-heading">
            <strong>{translate(language, 'yourOrder')}</strong>
            <span aria-live="polite" aria-atomic="true">
              {itemCount} {countLabel}
            </span>
          </div>
          {lines.length ? (
            <ul className="customer-cart-lines">
              {lines.map(({ item, quantity }) => (
                <li key={item.id}>
                  <span>
                    <b>{translateMenuItemName(item.name, language)}</b>
                    <small>
                      {translateMenuItemSize(item.size, language)} · {translate(language, 'quantityLabel')} {quantity} ·{' '}
                      {formatCurrency(item.price)} {translate(language, 'each')}
                    </small>
                  </span>
                  <strong>{formatCurrency(item.price * quantity)}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p className="customer-cart-empty">
              {translate(language, 'emptyOrder')}<br />{translate(language, 'emptyOrderHint')}
            </p>
          )}
          <div className="customer-subtotal">
            <span>{translate(language, 'subtotal')}</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
          <button
            className="customer-primary-button"
            type="button"
            disabled={!itemCount}
            onClick={onCheckout}
          >
            {translate(language, 'continueCheckout')} <span aria-hidden="true">→</span>
          </button>
          <p className="customer-summary-note">{translate(language, 'tipPaymentHint')}</p>
        </>
      )}
    </aside>
  )
}
