import { useEffect, useState, type FormEvent } from 'react'

import { fetchInventoryHistory, type InventorySnapshot } from '../../api/inventory'
import type { InventoryCategory, InventoryItem } from '../../types'

type DateRange = { start: string; end: string }

/**
 * Formats a date as the `YYYY-MM-DD` value used by date inputs and API calls.
 *
 * @private
 * @param {Date} date - Date to format in the user's local time zone.
 * @returns {string} The date input value.
 */
function toDateInputValue(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Returns the date range shown when the history view first opens.
 *
 * @private
 * @returns {DateRange} The last thirty days, including today.
 */
function defaultDateRange(): DateRange {
  const end = new Date()
  const start = new Date(end)
  start.setDate(start.getDate() - 29)
  return { start: toDateInputValue(start), end: toDateInputValue(end) }
}

/**
 * Formats a date for a compact chart axis label.
 *
 * @private
 * @param {string} value - Date in `YYYY-MM-DD` format.
 * @returns {string} The month and day.
 */
function shortDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Formats a date for screen readers and detailed displays.
 *
 * @private
 * @param {string} value - Date in `YYYY-MM-DD` format.
 * @returns {string} The full date with year, month name, and day.
 */
function accessibleDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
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
 * Renders a stock-count trend chart for one item with an exact-value data table.
 *
 * @private
 * @component
 * @param {Object} props - Component props.
 * @param {InventorySnapshot[]} props.snapshots - Recorded stock counts in ascending date order.
 * @param {string} props.item - Item name shown in the chart labels.
 * @param {string} props.unit - Display unit for the chart axis and tooltips.
 * @param {DateRange} props.range - Date range the chart covers, in `YYYY-MM-DD` format.
 * @returns {JSX.Element} The inventory history chart and its data table.
 */
function InventoryHistoryChart({
  snapshots,
  item,
  unit,
  range,
}: {
  snapshots: InventorySnapshot[]
  item: string
  unit: string
  range: DateRange
}) {
  const chart = { left: 62, right: 900, top: 28, bottom: 250 }
  const maxQuantity = Math.max(...snapshots.map(({ quantity }) => quantity), 0)
  const maxY = maxQuantity > 0 ? maxQuantity * 1.1 : 1
  const start = new Date(`${range.start}T00:00:00`).getTime()
  const end = new Date(`${range.end}T00:00:00`).getTime()
  const points = snapshots.map(({ date, quantity }) => {
    const day = new Date(`${date}T00:00:00`).getTime()
    const ratio = end === start ? 0.5 : Math.max(0, Math.min(1, (day - start) / (end - start)))
    return {
      x: chart.left + ratio * (chart.right - chart.left),
      y: chart.bottom - (quantity / maxY) * (chart.bottom - chart.top),
    }
  })
  const dateLabels = start === end
    ? [{ date: range.start, x: (chart.left + chart.right) / 2, anchor: 'middle' as const }]
    : [
        { date: range.start, x: chart.left, anchor: 'start' as const },
        { date: toDateInputValue(new Date((start + end) / 2)), x: (chart.left + chart.right) / 2, anchor: 'middle' as const },
        { date: range.end, x: chart.right, anchor: 'end' as const },
      ]

  return (
    <div>
      <div className="inventory-history-chart-scroll" tabIndex={0} role="region" aria-label={`${item} inventory chart`}>
        <svg
          className="inventory-history-chart"
          viewBox="0 0 940 310"
          role="img"
          aria-label={`${item} inventory quantity over time. A table of exact values follows.`}
        >
          <text className="sales-axis-title" x="14" y="18">Quantity ({unit || 'units'})</text>
          {[0, 1, 2, 3, 4].map((step) => {
            const value = (maxY / 4) * (4 - step)
            const y = chart.top + step * ((chart.bottom - chart.top) / 4)
            return (
              <g key={step}>
                <line className="sales-grid-line" x1={chart.left} y1={y} x2={chart.right} y2={y} />
                <text className="sales-axis-label" x={chart.left - 10} y={y + 4} textAnchor="end">
                  {Number(value.toFixed(2))}
                </text>
              </g>
            )
          })}
          <line className="sales-axis-line" x1={chart.left} y1={chart.bottom} x2={chart.right} y2={chart.bottom} />
          {points.length > 1 && (
            <polyline
              className="inventory-history-line"
              points={points.map(({ x, y }) => `${x},${y}`).join(' ')}
            />
          )}
          {points.map(({ x, y }, index) => (
            <circle
              className="inventory-history-point"
              key={snapshots[index].date}
              cx={x}
              cy={y}
              r="4"
            >
              <title>{`${shortDate(snapshots[index].date)}: ${snapshots[index].quantity} ${unit}`}</title>
            </circle>
          ))}
          {dateLabels.map(({ date, x, anchor }, index) => (
            <text className="sales-axis-label" key={`${date}-${index}`} x={x} y={chart.bottom + 22} textAnchor={anchor}>
              {shortDate(date)}
            </text>
          ))}
          <text className="sales-axis-title" x={(chart.left + chart.right) / 2} y="300" textAnchor="middle">
            Date
          </text>
        </svg>
      </div>
      <details className="chart-data">
        <summary>View inventory history data</summary>
        <table>
          <caption className="sr-only">
            {item} inventory quantities by date ({unit || 'units'})
          </caption>
          <thead>
            <tr><th scope="col">Date</th><th scope="col">Quantity ({unit || 'units'})</th></tr>
          </thead>
          <tbody>
            {snapshots.map(({ date, quantity }) => (
              <tr key={date}><th scope="row">{accessibleDate(date)}</th><td>{quantity}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}

/**
 * Inventory history view for one item in the selected storage category.
 *
 * Loads recorded stock counts for the first item by default and reloads when the manager selects a
 * different item or date range. Reports loading, empty, and error states beside the controls.
 *
 * @component
 * @category Inventory components
 * @param {Object} props - Component props.
 * @param {InventoryItem[]} props.items - Items available in the selected category.
 * @param {InventoryCategory} props.category - Storage category currently displayed.
 * @returns {JSX.Element} The inventory history section.
 */
export default function InventoryHistory({
  items,
  category,
}: {
  items: InventoryItem[]
  category: InventoryCategory
}) {
  const [dates, setDates] = useState<DateRange>(defaultDateRange)
  const [loadedRange, setLoadedRange] = useState<DateRange>(defaultDateRange)
  const [selectedItemValue, setSelectedItemValue] = useState('')
  const [snapshots, setSnapshots] = useState<InventorySnapshot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const selectedItem = items.some(({ name }) => name === selectedItemValue)
    ? selectedItemValue
    : items[0]?.name ?? ''
  const item = items.find(({ name }) => name === selectedItem)

  useEffect(() => {
    if (!item) return

    let active = true
    fetchInventoryHistory(selectedItem, category, loadedRange.start, loadedRange.end)
      .then((data) => {
        if (active) setSnapshots(data)
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Inventory history could not be loaded.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [category, item, loadedRange, selectedItem])

  /**
   * Validates the chosen date range and reloads history for it.
   *
   * @param {FormEvent<HTMLFormElement>} event - Submit event from the history form.
   */
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (dates.start > dates.end) {
      setError('The start date must be on or before the end date.')
      return
    }
    setError('')
    setSnapshots([])
    setLoading(true)
    setLoadedRange({ ...dates })
  }

  const unit = displayUnit(item?.unit, category)

  return (
    <section className="inventory-history" aria-labelledby="inventory-history-title">
      <div className="inventory-history-heading">
        <div>
          <h3 id="inventory-history-title">Inventory history</h3>
          <p className="muted">Review recorded stock counts for an item over time.</p>
        </div>
        <form className="inventory-history-form" onSubmit={handleSubmit}>
          <label>
            Item
            <select
              value={selectedItem}
              onChange={(event) => {
                setSelectedItemValue(event.target.value)
                setSnapshots([])
                setError('')
                setLoading(true)
              }}
              required
              disabled={items.length === 0}
            >
              {items.map(({ name }) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <label>
            Start date
            <input
              type="date"
              value={dates.start}
              onChange={(event) => setDates((current) => ({ ...current, start: event.target.value }))}
              required
            />
          </label>
          <label>
            End date
            <input
              type="date"
              value={dates.end}
              onChange={(event) => setDates((current) => ({ ...current, end: event.target.value }))}
              required
            />
          </label>
          <button type="submit" disabled={loading || !item}>Update graph</button>
        </form>
      </div>
      {error && <p className="error-message" role="alert">{error}</p>}
      {loading && item ? (
        <p className="muted" role="status">Loading inventory history…</p>
      ) : !item ? (
        <p className="muted">No inventory items available.</p>
      ) : snapshots.length ? (
        <>
          <InventoryHistoryChart
            snapshots={snapshots}
            item={selectedItem}
            unit={unit}
            range={loadedRange}
          />
          <p className="inventory-history-note muted">
            Counts are recorded when inventory changes; the graph connects recorded points.
          </p>
        </>
      ) : (
        <p className="muted">No inventory snapshots are available for this item and date range.</p>
      )}
    </section>
  )
}
