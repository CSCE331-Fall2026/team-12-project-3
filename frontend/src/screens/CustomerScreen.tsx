import { useEffect, useMemo, useRef, useState } from 'react'

import { fetchCategoryItems, fetchPopularItems, placeCustomerOrder } from '../api/customerMenu'
import CategoryTabs from '../components/customer/CategoryTabs'
import CheckoutScreen from '../components/customer/CheckoutScreen'
import MenuItemCard from '../components/customer/MenuItemCard'
import OrderSummary from '../components/customer/OrderSummary'
import type { CartLine } from '../components/customer/OrderSummary'
import { customerMenuCategories } from '../types'
import type { CustomerPaymentMethod, GoogleProfile, MenuCategory, MenuItem } from '../types'
import { translate, translateMenuItemName, translateMenuItemSize, useLanguage } from '../i18n'

type CustomerScreenProps = { profile: GoogleProfile | null }
type MenuData = { popular: MenuItem[]; categories: Record<string, MenuItem[]> }

type ItemGridProps = {
  groups: MenuItem[][]
  quantities: Record<number, number>
  onChange: (item: MenuItem, quantity: number) => void
}

/**
 * Groups size variants of the same menu item together.
 *
 * @private
 * @param {MenuItem[]} items - Menu items to group.
 * @returns {MenuItem[][]} One entry per item name and category, each containing that item's variants.
 */
function groupMenuItems(items: MenuItem[]) {
  const groups = new Map<string, MenuItem[]>()
  items.forEach((item) => {
    const key = `${item.category}:${item.name.trim().toLocaleLowerCase()}`
    groups.set(key, [...(groups.get(key) ?? []), item])
  })
  return [...groups.values()]
}

/**
 * Displays a grid of menu item cards, or an empty message when the section has no items.
 *
 * @private
 * @component
 * @param {ItemGridProps} props - Component props.
 * @param {MenuItem[][]} props.groups - Menu items grouped by name, each with its size variants.
 * @param {Record<number, number>} props.quantities - Selected quantity per menu item ID.
 * @param {Function} props.onChange - Called when a variant's quantity changes.
 * @returns {JSX.Element} The item grid or empty message.
 */
function ItemGrid({ groups, quantities, onChange }: ItemGridProps) {
  const language = useLanguage()
  if (!groups.length) {
    return <p className="customer-empty-category">{translate(language, 'noItems')}</p>
  }

  return (
    <div className="customer-item-grid">
      {groups.map((items) => (
        <MenuItemCard
          key={`${items[0].category}:${items[0].name}`}
          items={items}
          quantities={quantities}
          onChange={onChange}
        />
      ))}
    </div>
  )
}

/**
 * Customer ordering experience.
 *
 * Loads the full menu, lets the customer browse categories and choose quantities by size, then moves
 * through checkout to an order confirmation. Menu categories load independently, so one failing
 * category does not hide the rest of the menu. The screen reports loading, empty, error, and success
 * states in context and keeps the cart available when order submission fails.
 *
 * @component
 * @category Screens
 * @param {Object} props - Component props.
 * @param {GoogleProfile | null} props.profile - Signed-in customer, used for the screen-reader session notice.
 * @returns {JSX.Element} The menu, checkout, or confirmation step of customer ordering.
 */
export default function CustomerScreen({ profile }: CustomerScreenProps) {
  const language = useLanguage()
  const [step, setStep] = useState<'menu' | 'checkout' | 'complete'>('menu')
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('POPULAR')
  const [menu, setMenu] = useState<MenuData>({ popular: [], categories: {} })
  const [quantities, setQuantities] = useState<Record<number, number>>({})
  const [loading, setLoading] = useState(true)
  const [menuError, setMenuError] = useState('')
  const [orderError, setOrderError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [successNote, setSuccessNote] = useState('')
  const [cartAnnouncement, setCartAnnouncement] = useState('')
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({})
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    let cancelled = false

    Promise.allSettled([
      fetchPopularItems(),
      fetchCategoryItems('ENTREE'),
      fetchCategoryItems('SIDE'),
      fetchCategoryItems('APPETIZER'),
      fetchCategoryItems('DRINK'),
    ]).then((results) => {
      if (cancelled) return

      const [popular, entrees, sides, appetizers, drinks] = results
      const categories: Record<string, MenuItem[]> = {}
      const errors: string[] = []
      const categoryResults = [
        ['ENTREE', entrees],
        ['SIDE', sides],
        ['APPETIZER', appetizers],
        ['DRINK', drinks],
      ] as const

      categoryResults.forEach(([key, result]) => {
        if (result.status === 'fulfilled') {
          categories[key] = result.value
        } else {
          errors.push(
            result.reason instanceof Error
              ? result.reason.message
              : 'A menu category could not be loaded.',
          )
        }
      })

      if (popular.status === 'fulfilled') {
        setMenu({ popular: popular.value, categories })
      } else {
        const detail = popular.reason instanceof Error
          ? popular.reason.message
          : 'The popular menu could not be loaded.'
        errors.unshift(detail)
        setMenu({ popular: [], categories })
      }

      setMenuError(errors[0] ?? '')
      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (step === 'menu' || step === 'complete') {
      stepHeadingRef.current?.focus()
    }
  }, [step])

  const lines = useMemo<CartLine[]>(() => {
    const allItems = [...menu.popular, ...Object.values(menu.categories).flat()]
    const uniqueItems = new Map<number, MenuItem>()
    allItems.forEach((item) => uniqueItems.set(item.id, item))

    return Object.entries(quantities)
      .map(([id, quantity]) => ({ item: uniqueItems.get(Number(id)), quantity }))
      .filter((line): line is CartLine => Boolean(line.item) && line.quantity > 0)
  }, [menu, quantities])

  const subtotal = lines.reduce((total, line) => total + line.item.price * line.quantity, 0)

  /**
   * Updates the cart quantity for one menu item variant and announces the change to assistive technology.
   *
   * @param {MenuItem} item - Menu item variant whose quantity changed.
   * @param {number} quantity - New quantity; zero or less removes the item from the cart.
   */
  const handleQuantityChange = (item: MenuItem, quantity: number) => {
    const size = translateMenuItemSize(item.size, language)
    const name = translateMenuItemName(item.name, language)
    setCartAnnouncement(`${size} ${name}: ${Math.max(0, quantity)} ${translate(language, 'selected')}.`)
    setQuantities((current) => {
      const next = { ...current }
      if (quantity <= 0) {
        delete next[item.id]
      } else {
        next[item.id] = quantity
      }
      return next
    })
  }

  /**
   * Selects a menu category and, on narrow screens, scrolls its section into view.
   *
   * @param {MenuCategory} category - Category chosen in the category tabs.
   */
  const handleCategorySelect = (category: MenuCategory) => {
    setActiveCategory(category)
    if (window.matchMedia('(max-width: 760px)').matches) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      sectionRefs.current[category]?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    }
  }

  /**
   * Opens the checkout step and clears any previous order error.
   */
  const handleCheckout = () => {
    setOrderError('')
    setStep('checkout')
  }

  /**
   * Submits the current cart with the chosen tip and payment method.
   *
   * On success, shows the confirmation step and clears the cart. On failure, reports the error in
   * checkout and leaves the cart intact so the customer can retry.
   *
   * @param {number} tip - Tip amount in US dollars.
   * @param {CustomerPaymentMethod} method - Payment method chosen by the customer.
   * @returns {Promise<void>} Resolves when submission has finished, successfully or not.
   */
  const handlePlaceOrder = async (tip: number, method: CustomerPaymentMethod) => {
    setSubmitting(true)
    setOrderError('')
    try {
      // JSON object keys are strings; Jackson converts these item ID keys to integers.
      const itemMap: Record<string, number> = Object.fromEntries(
        lines.map(({ item, quantity }) => [String(item.id), quantity]),
      )
      const totalPrice = Math.round((subtotal + tip + Number.EPSILON) * 100) / 100
      await placeCustomerOrder(itemMap, method, totalPrice)
      setSuccessNote(
        translate(language, 'paymentSelected').replace('{method}', translate(language, method === 'DINING_DOLLARS' ? 'diningDollars' : 'card')),
      )
      setStep('complete')
      setQuantities({})
    } catch (error) {
      setOrderError(
        error instanceof Error ? error.message : translate(language, 'orderFailed'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (step === 'checkout') {
    return (
      <CheckoutScreen
        lines={lines}
        subtotal={subtotal}
        submitting={submitting}
        error={orderError}
        onBack={() => setStep('menu')}
        onPlaceOrder={(tip, method) => { void handlePlaceOrder(tip, method) }}
      />
    )
  }

  if (step === 'complete') {
    return (
      <main className="customer-page customer-success-page">
        <section className="customer-success-card" aria-labelledby="order-success-title">
          <div className="customer-success-icon" aria-hidden="true">✓</div>
          <div className="eyebrow orange">{translate(language, 'orderReceived')}</div>
          <h1 id="order-success-title" ref={stepHeadingRef} tabIndex={-1}>
            {translate(language, 'thanksOrder')}
          </h1>
          <p>{translate(language, 'orderPlaced')}</p>
          <small>{successNote}</small>
          <button
            className="customer-primary-button"
            type="button"
            onClick={() => setStep('menu')}
          >
            {translate(language, 'startNewOrder')}
          </button>
        </section>
      </main>
    )
  }

  const visibleItems = activeCategory === 'POPULAR'
    ? menu.popular
    : (menu.categories[activeCategory] ?? [])
  const visibleGroups = groupMenuItems(visibleItems)
  const categoryTranslationKeys = { POPULAR: 'popular', ENTREE: 'entrees', SIDE: 'sides', APPETIZER: 'appetizers', DRINK: 'drinks' } as const
  const activeCategoryLabel = translate(language, categoryTranslationKeys[activeCategory])
  const categoriesWithPopular = customerMenuCategories.map(({ id }) => {
    const items = id === 'POPULAR' ? menu.popular : (menu.categories[id] ?? [])
    return { id, groups: groupMenuItems(items) }
  })

  return (
    <main className="customer-page customer-menu-page">
      <div className="customer-menu-heading">
        <div>
          <div className="eyebrow orange">{translate(language, 'madeFresh')}</div>
          <h1 ref={stepHeadingRef} tabIndex={-1}>{translate(language, 'menuTitle')}</h1>
          <p>
            {translate(language, 'pickupAt')} <strong>MSC Food Court</strong><span> · </span>{translate(language, 'readyIn')}
          </p>
        </div>
        <div className="customer-stepper" role="group" aria-label={translate(language, 'orderProgress')}>
          <b aria-current="step">01&nbsp; {translate(language, 'menu')}</b>
          <i />
          <span>02&nbsp; {translate(language, 'checkout')}</span>
        </div>
      </div>
      <CategoryTabs category={activeCategory} onSelect={handleCategorySelect} />
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {activeCategoryLabel}: {visibleGroups.length} {visibleGroups.length === 1 ? translate(language, 'item') : translate(language, 'items')}.
      </span>
      {menuError && <p className="customer-menu-error" role="status">{menuError}</p>}
      {loading ? (
        <div className="customer-loading" role="status">{translate(language, 'loadingMenu')}</div>
      ) : (
        <div className="customer-menu-body">
          <div className="customer-menu-scroll">
            <div className="customer-mobile-sections">
              {categoriesWithPopular.map(({ id, groups }) => (
                <section
                  className="customer-menu-section"
                  key={id}
                  ref={(element) => { sectionRefs.current[id] = element }}
                >
                  <div className="customer-section-heading">
                    <h2>{translate(language, categoryTranslationKeys[id])}</h2>
                    <span>{groups.length} {groups.length === 1 ? translate(language, 'item') : translate(language, 'items')}</span>
                  </div>
                  <ItemGrid
                    groups={groups}
                    quantities={quantities}
                    onChange={handleQuantityChange}
                  />
                </section>
              ))}
            </div>
            <div className="customer-desktop-items">
              <div className="customer-section-heading">
                <h2>{activeCategoryLabel}</h2>
                <span>{visibleGroups.length} {visibleGroups.length === 1 ? translate(language, 'item') : translate(language, 'items')}</span>
              </div>
              <ItemGrid
                groups={visibleGroups}
                quantities={quantities}
                onChange={handleQuantityChange}
              />
            </div>
          </div>
          <div className="customer-desktop-summary">
            <OrderSummary lines={lines} subtotal={subtotal} onCheckout={handleCheckout} />
          </div>
        </div>
      )}
      <div className="customer-mobile-summary">
        <OrderSummary
          lines={lines}
          subtotal={subtotal}
          onCheckout={handleCheckout}
          mobile
        />
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {cartAnnouncement}
      </span>
      {profile && <span className="sr-only">Signed in as {profile.email}</span>}
    </main>
  )
}
