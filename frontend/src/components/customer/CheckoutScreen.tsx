import { useEffect, useRef, useState } from 'react'

import { menuCategoryArt } from '../../types'
import type { CustomerPaymentMethod } from '../../types'
import type { CartLine } from './OrderSummary'

type CheckoutScreenProps = {
  lines: CartLine[]
  subtotal: number
  submitting: boolean
  error: string
  onBack: () => void
  onPlaceOrder: (tip: number, method: CustomerPaymentMethod) => void
}

const tipOptions = [0, 0.1, 0.15, 0.2]

function formatCurrency(value: number) {
  return `$${value.toFixed(2)}`
}

function selectedClassName(base: string, selected: boolean) {
  return `${base}${selected ? ' selected' : ''}`
}

export default function CheckoutScreen({
  lines,
  subtotal,
  submitting,
  error,
  onBack,
  onPlaceOrder,
}: CheckoutScreenProps) {
  const [tipPercent, setTipPercent] = useState(0.15)
  const [customTip, setCustomTip] = useState('')
  const [customSelected, setCustomSelected] = useState(false)
  const [method, setMethod] = useState<CustomerPaymentMethod>('CREDIT_CARD')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const tip = customSelected ? Math.max(0, Number(customTip) || 0) : subtotal * tipPercent
  const total = subtotal + tip
  const itemCount = lines.reduce((count, line) => count + line.quantity, 0)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  const handleTipSelect = (percent: number) => {
    setCustomSelected(false)
    setTipPercent(percent)
  }

  return (
    <main className="customer-page customer-checkout-page">
      <div className="customer-checkout-heading">
        <div>
          <div className="eyebrow orange">Almost there</div>
          <h1 ref={headingRef} tabIndex={-1}>Review &amp; pay</h1>
          <p className="muted">Your favorites, ready to go.</p>
        </div>
        <div className="customer-stepper" role="group" aria-label="Order progress">
          <span>01&nbsp; Menu</span>
          <i />
          <b aria-current="step">02&nbsp; Checkout</b>
        </div>
      </div>
      <div className="customer-checkout-grid">
        <section className="customer-panel">
          <h2>Your order <span className="customer-count-pill">{itemCount} ITEMS</span></h2>
          <ul className="customer-review-lines">
            {lines.map(({ item, quantity }) => (
              <li key={item.id}>
                <div className="customer-review-art">
                  {item.imageURL ? (
                    <img src={item.imageURL} alt="" />
                  ) : (
                    <span aria-hidden="true">{menuCategoryArt[item.category] ?? '🥡'}</span>
                  )}
                </div>
                <span>
                  <b>{item.name}</b>
                  <small>{item.size.toLowerCase()} · Quantity {quantity}</small>
                </span>
                <strong>{formatCurrency(item.price * quantity)}</strong>
              </li>
            ))}
          </ul>
          <div className="customer-cost-lines">
            <div><span>Subtotal</span><b>{formatCurrency(subtotal)}</b></div>
            <div><span>Tip</span><b>{formatCurrency(tip)}</b></div>
            <div className="customer-grand-total">
              <span>Total</span><strong>{formatCurrency(total)}</strong>
            </div>
          </div>
        </section>
        <section className="customer-panel customer-payment-panel">
          <fieldset className="customer-choice-group">
            <legend>Add a tip</legend>
            <div className="customer-tip-options">
              {tipOptions.map((percent) => (
                <label
                  className={selectedClassName(
                    'customer-tip-option',
                    !customSelected && tipPercent === percent,
                  )}
                  key={percent}
                >
                  <input
                    type="radio"
                    name="tip"
                    checked={!customSelected && tipPercent === percent}
                    onChange={() => handleTipSelect(percent)}
                  />
                  <strong>{percent === 0 ? 'No tip' : `${percent * 100}%`}</strong>
                  <small>{formatCurrency(subtotal * percent)}</small>
                </label>
              ))}
              <label className={selectedClassName('customer-tip-option', customSelected)}>
                <input
                  type="radio"
                  name="tip"
                  checked={customSelected}
                  onChange={() => setCustomSelected(true)}
                />
                <strong>Custom</strong>
                <small>Enter amount</small>
              </label>
            </div>
          </fieldset>
          {customSelected && (
            <label className="customer-custom-tip">
              Custom tip amount
              <input
                type="number"
                aria-label="Custom tip amount in dollars"
                min="0"
                step="0.01"
                value={customTip}
                placeholder="0.00"
                onChange={(event) => setCustomTip(event.target.value)}
              />
            </label>
          )}
          <fieldset className="customer-choice-group customer-payment-options">
            <legend>Payment method</legend>
            <label className={selectedClassName('customer-payment-choice', method === 'CREDIT_CARD')}>
              <input
                type="radio"
                name="payment"
                checked={method === 'CREDIT_CARD'}
                onChange={() => setMethod('CREDIT_CARD')}
              />
              <span><b>Credit or debit card</b></span>
            </label>
            <label
              className={selectedClassName('customer-payment-choice', method === 'DINING_DOLLARS')}
            >
              <input
                type="radio"
                name="payment"
                checked={method === 'DINING_DOLLARS'}
                onChange={() => setMethod('DINING_DOLLARS')}
              />
              <span>
                <b>Dining dollars</b>
                <small>Campus account</small>
              </span>
            </label>
          </fieldset>
          {error && <p className="customer-action-error" role="alert">{error}</p>}
          <button
            className="customer-primary-button customer-place-button"
            type="button"
            disabled={submitting}
            onClick={() => onPlaceOrder(tip, method)}
          >
            {submitting ? 'Placing order…' : `Place order · ${formatCurrency(total)}`}
          </button>
          <button className="customer-back-button" type="button" onClick={onBack}>
            ← Back to menu
          </button>
        </section>
      </div>
    </main>
  )
}
