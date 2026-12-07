import { useEffect, useState, type FormEvent } from 'react'

import { fetchSalesReport, type SalesReportData } from '../api'

type DateRange = { start: string; end: string }
type DailySales = { date: string; revenue: number; items: ItemSales[] }
type ItemSales = { name: string; revenue: number }

const messages = {
  en: {
    day: 'Day',
    itemBreakdown: 'Sales by item',
    totalSales: 'Total sales',
    noItemsSold: 'No items sold on this day.',
  },
} as const

/**
 * Returns the chart labels for a locale, falling back to English.
 *
 * @private
 * @param {string} locale - Browser locale such as `en-US`.
 * @returns {Object} Chart labels in the matching language.
 */
function getMessages(locale: string) {
  const language = locale.split('-')[0] as keyof typeof messages
  return messages[language] ?? messages.en
}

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
 * Returns the date range shown when the sales report first opens.
 *
 * @private
 * @returns {DateRange} The last seven days, including today.
 */
function defaultDateRange(): DateRange {
  const end = new Date()
  const start = new Date(end)
  start.setDate(start.getDate() - 6)
  return { start: toDateInputValue(start), end: toDateInputValue(end) }
}

/**
 * Lists every calendar day in a date range.
 *
 * @private
 * @param {DateRange} range - Inclusive start and end dates in `YYYY-MM-DD` format.
 * @returns {string[]} Each date in the range, in ascending order.
 */
function datesInRange(range: DateRange): string[] {
  const dates: string[] = []
  const current = new Date(`${range.start}T00:00:00`)
  const end = new Date(`${range.end}T00:00:00`)
  while (current <= end) {
    dates.push(toDateInputValue(current))
    current.setDate(current.getDate() + 1)
  }
  return dates
}

/**
 * Formats a number as US dollars for a locale.
 *
 * @private
 * @param {number} value - Amount in US dollars.
 * @param {string} locale - Locale used for number formatting.
 * @returns {string} The formatted currency amount.
 */
function currency(value: number, locale: string) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(value)
}

/**
 * Formats a date for a compact chart axis label.
 *
 * @private
 * @param {string} value - Date in `YYYY-MM-DD` format.
 * @param {string} locale - Locale used for date formatting.
 * @returns {string} The month and day.
 */
function shortDate(value: string, locale: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Formats a date for screen readers and detailed displays.
 *
 * @private
 * @param {string} value - Date in `YYYY-MM-DD` format.
 * @param {string} locale - Locale used for date formatting.
 * @returns {string} The full date with year, month name, and day.
 */
function accessibleDate(value: string, locale: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Combines a report's daily item revenue into totals for the whole range.
 *
 * @private
 * @param {SalesReportData} report - Revenue keyed by date, then by menu item name.
 * @returns {ItemSales[]} Item totals sorted from highest to lowest revenue.
 */
function buildItemSales(report: SalesReportData): ItemSales[] {
  const totals: Record<string, number> = {}
  Object.values(report).forEach((items) => {
    Object.entries(items).forEach(([name, revenue]) => {
      totals[name] = (totals[name] ?? 0) + revenue
    })
  })
  return Object.entries(totals)
    .map(([name, revenue]) => ({ name, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
}

/**
 * Renders the interactive daily revenue chart with a selected-day breakdown and data table.
 *
 * Points can be focused or activated with the keyboard. The exact values are also available in a
 * disclosure table for assistive technology and low-vision users.
 *
 * @private
 * @component
 * @param {Object} props - Component props.
 * @param {DailySales[]} props.dailySales - Revenue and item sales per day, in ascending date order.
 * @param {string} props.locale - Locale used for currency and date formatting.
 * @returns {JSX.Element} The sales trend chart and its data table.
 */
function SalesTrendChart({ dailySales, locale }: { dailySales: DailySales[]; locale: string }) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const copy = getMessages(locale)
  const selectedDay = dailySales.find(({ date }) => date === selectedDate)
  const chart = { left: 62, right: 900, top: 24, bottom: 250 }
  const maxRevenue = Math.max(...dailySales.map(({ revenue }) => revenue), 0)
  const maxY = maxRevenue > 0 ? Math.ceil(maxRevenue / 4) * 4 : 4
  const points = dailySales.map(({ revenue }, index) => {
    const x = chart.left + index * ((chart.right - chart.left) / Math.max(dailySales.length - 1, 1))
    const y = chart.bottom - (revenue / maxY) * (chart.bottom - chart.top)
    return { x, y }
  })
  const dateLabels = [
    { date: dailySales[0]?.date, x: chart.left },
    { date: dailySales[Math.floor((dailySales.length - 1) / 2)]?.date, x: (chart.left + chart.right) / 2 },
    { date: dailySales[dailySales.length - 1]?.date, x: chart.right },
  ]

  return (
    <div>
      <div className="sales-chart-scroll" tabIndex={0} role="region" aria-label="Daily sales chart">
        <svg
          className="sales-chart"
          viewBox="0 0 940 310"
          role="img"
          aria-label="Daily sales revenue trend. A table of exact values follows."
        >
          <text className="sales-axis-title" x="14" y="18">Revenue (USD)</text>
          {[0, 1, 2, 3, 4].map((step) => {
            const value = (maxY / 4) * (4 - step)
            const y = chart.top + step * ((chart.bottom - chart.top) / 4)
            return (
              <g key={step}>
                <line className="sales-grid-line" x1={chart.left} y1={y} x2={chart.right} y2={y} />
                <text className="sales-axis-label" x={chart.left - 10} y={y + 4} textAnchor="end">
                  {currency(value, locale)}
                </text>
              </g>
            )
          })}
          <line className="sales-axis-line" x1={chart.left} y1={chart.bottom} x2={chart.right} y2={chart.bottom} />
          {points.length > 1 && (
            <polyline
              className="sales-trend-line"
              points={points.map(({ x, y }) => `${x},${y}`).join(' ')}
            />
          )}
          {points.map(({ x, y }, index) => (
            <circle
              className={`sales-trend-point ${selectedDate === dailySales[index].date ? 'sales-trend-point-selected' : ''}`}
              key={dailySales[index].date}
              cx={x}
              cy={y}
              r="5"
              tabIndex={0}
              role="button"
              aria-label={`${copy.day}: ${accessibleDate(dailySales[index].date, locale)}, ${dailySales[index].items.map(({ name, revenue }) => `${name}: ${currency(revenue, locale)}`).join(', ')}, ${copy.totalSales}: ${currency(dailySales[index].revenue, locale)}`}
              onFocus={() => setSelectedDate(dailySales[index].date)}
              onClick={() => setSelectedDate(dailySales[index].date)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setSelectedDate(dailySales[index].date)
                }
              }}
            />
          ))}
          {dateLabels.map(({ date, x }, index) => date && (
            <text
              className="sales-axis-label"
              key={`${date}-${index}`}
              x={x}
              y={chart.bottom + 22}
              textAnchor={index === 0 ? 'start' : index === 2 ? 'end' : 'middle'}
            >
              {shortDate(date, locale)}
            </text>
          ))}
          <text className="sales-axis-title" x={(chart.left + chart.right) / 2} y="300" textAnchor="middle">
            Date
          </text>
        </svg>
      </div>
      {selectedDay && (
        <div className="sales-day-detail" role="status" aria-live="polite">
          <div className="sales-day-detail-row">
            <span>{copy.day}</span>
            <strong>{accessibleDate(selectedDay.date, locale)}</strong>
          </div>
          <h4>{copy.itemBreakdown}</h4>
          {selectedDay.items.length ? (
            <ul className="sales-day-item-list">
              {selectedDay.items.map(({ name, revenue }) => (
                <li key={name}><span>{name}</span><strong>{currency(revenue, locale)}</strong></li>
              ))}
            </ul>
          ) : <span>{copy.noItemsSold}</span>}
          <div className="sales-day-detail-row sales-day-detail-total">
            <span>{copy.totalSales}</span>
            <strong>{currency(selectedDay.revenue, locale)}</strong>
          </div>
        </div>
      )}
      <details className="chart-data">
        <summary>View daily sales data</summary>
        <table>
          <caption className="sr-only">
            Daily revenue from {accessibleDate(dailySales[0].date, locale)} to {accessibleDate(dailySales[dailySales.length - 1].date, locale)}
          </caption>
          <thead>
            <tr><th scope="col">Date</th><th scope="col">Revenue</th></tr>
          </thead>
          <tbody>
            {dailySales.map(({ date, revenue }) => (
              <tr key={date}><th scope="row">{accessibleDate(date, locale)}</th><td>{currency(revenue, locale)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}

/**
 * Manager sales report with a date range, daily revenue trend, and top-selling items.
 *
 * Loads a default range of the last seven days on mount. Updating the range reloads the report and
 * reports validation, loading, empty, and error states in context.
 *
 * @component
 * @category Shared components
 * @returns {JSX.Element} The sales report section.
 */
export default function SalesReport() {
  const locale = navigator.language || 'en-US'
  const [dates, setDates] = useState<DateRange>(defaultDateRange)
  const [loadedRange, setLoadedRange] = useState<DateRange>(defaultDateRange)
  const [report, setReport] = useState<SalesReportData>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchSalesReport(loadedRange.start, loadedRange.end)
      .then((data) => {
        if (!active) return
        setReport(data)
        setError('')
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Sales report could not be loaded.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [loadedRange])

  /**
   * Validates the chosen date range and reloads the report for it.
   *
   * @param {FormEvent<HTMLFormElement>} event - Submit event from the date range form.
   */
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (dates.start > dates.end) {
      setError('The start date must be on or before the end date.')
      return
    }
    setError('')
    setLoading(true)
    setReport({})
    setLoadedRange({ ...dates })
  }

  const dailySales = datesInRange(loadedRange).map((date) => ({
    date,
    revenue: Object.values(report[date] ?? {}).reduce((total, value) => total + value, 0),
    items: Object.entries(report[date] ?? {})
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue),
  }))
  const itemSales = buildItemSales(report)
  const totalRevenue = dailySales.reduce((total, day) => total + day.revenue, 0)

  return (
    <section className="sales-report" aria-labelledby="sales-report-title">
      <div className="sales-report-heading">
        <div>
          <h2 id="sales-report-title">Sales report</h2>
          <p className="muted">Track daily revenue and see which menu items are selling.</p>
        </div>
        <form className="sales-date-form" onSubmit={handleSubmit}>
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
          <button type="submit" disabled={loading}>Update report</button>
        </form>
      </div>
      {error && <p className="error-message" role="alert">{error}</p>}
      {loading ? (
        <p className="muted" role="status">Loading sales report…</p>
      ) : (
        <>
          <div className="sales-summary">
            <span className="sales-summary-label">Total revenue</span>
            <strong>{currency(totalRevenue, locale)}</strong>
            <span className="muted">{shortDate(loadedRange.start, locale)} – {shortDate(loadedRange.end, locale)}</span>
          </div>
          <div className="sales-report-grid">
            <section className="sales-card" aria-labelledby="sales-trend-title">
              <h3 id="sales-trend-title">Daily sales trend</h3>
              {dailySales.length > 0
                ? <SalesTrendChart dailySales={dailySales} locale={locale} />
                : <p className="muted">Select a valid date range to view sales.</p>}
            </section>
            <section className="sales-card" aria-labelledby="top-items-title">
              <h3 id="top-items-title">Top-selling items</h3>
              {itemSales.length ? (
                <ol className="sales-item-list">
                  {itemSales.slice(0, 10).map(({ name, revenue }) => (
                    <li key={name}><span>{name}</span><strong>{currency(revenue, locale)}</strong></li>
                  ))}
                </ol>
              ) : (
                <p className="muted">No sales in this date range.</p>
              )}
            </section>
          </div>
        </>
      )}
    </section>
  )
}
