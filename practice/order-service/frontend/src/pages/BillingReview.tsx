import { useEffect, useState } from 'react'
import { ApiError, request, shortId, sku } from '../api'
import type { Item, Replica } from '../api'

type Fact = {
  orderId: string
  createdAt: string
  invoiceId: string | null
  documentId: string | null
}
type Decision = {
  action: 'NO_ORDERS' | 'CREATE_INVOICE' | 'RENDER_DOCUMENT' | 'READY'
  orderId: string | null
}
type Review = { facts: Fact[]; decision: Decision }

function explain(error: unknown) {
  return error instanceof ApiError
    ? `${error.status} ${error.code} · ${error.message}`
    : 'Could not read this review.'
}

function Snapshot({ replica, productId }: { replica: Replica; productId: number }) {
  const path = `/workspace/billing-review/${productId}`
  const [facts, setFacts] = useState<Fact[]>()
  const [decision, setDecision] = useState<Decision>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(true)

  useEffect(() => {
    let active = true
    request<Fact[]>(replica, `${path}/facts`)
      .then((rows) => {
        if (active) setFacts(rows)
      })
      .catch((e) => {
        if (active) setError(explain(e))
      })
      .finally(() => {
        if (active) setBusy(false)
      })
    return () => {
      active = false
    }
  }, [replica, path])

  async function check() {
    setBusy(true)
    setError('')
    setDecision(undefined)
    try {
      const review = await request<Review>(replica, path)
      setFacts(review.facts)
      setDecision(review.decision)
    } catch (e) {
      setError(explain(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {facts &&
        (facts.length ? (
          <div className="table-scroll">
            <table aria-label="Latest five orders for the selected product, oldest first">
              <thead>
                <tr>
                  <th>Order · oldest first</th>
                  <th>Its invoice</th>
                  <th>That invoice’s document</th>
                </tr>
              </thead>
              <tbody>
                {facts.map((row) => (
                  <tr key={row.orderId}>
                    <td data-label="Order">
                      <strong className="mono" title={row.orderId}>
                        #{shortId(row.orderId)}
                      </strong>
                      <small>{new Date(row.createdAt).toLocaleString()}</small>
                    </td>
                    <td data-label="Invoice" className="mono" title={row.invoiceId ?? undefined}>
                      {row.invoiceId ? `INV-${shortId(row.invoiceId)}` : 'Missing'}
                    </td>
                    <td data-label="Document" className="mono" title={row.documentId ?? undefined}>
                      {row.documentId ? `DOC-${shortId(row.documentId)}` : 'Missing'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="review-empty">
            No orders for this product. Try a different product or place an order.
          </p>
        ))}
      <div className="review-actions">
        <button className="button primary" onClick={check} disabled={busy || !facts}>
          {busy ? 'Reading…' : 'Check decision'}
        </button>
        <span role="status">
          {decision && (
            <strong>
              {decision.action}
              {decision.orderId && ` · Order #${shortId(decision.orderId)}`}
            </strong>
          )}
          {!decision && !error && 'Predict the first action. Checking reads a fresh snapshot.'}
        </span>
      </div>
      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}
    </>
  )
}

export default function BillingReview({ items, replica }: { items: Item[]; replica: Replica }) {
  const [selected, setSelected] = useState<number>()
  const [revision, setRevision] = useState(0)
  const productId =
    items.find((item) => item.productId === selected)?.productId ??
    items.find((item) => item.productId === 15015)?.productId ??
    items[0]?.productId
  if (!productId) return null
  return (
    <section className="panel billing-review" aria-label="Finance review">
      <div className="panel-heading">
        <div>
          <h2>
            Can finance file this batch? <span className="count-pill">Exercise 015</span>
          </h2>
          <p>
            Each of the latest five orders needs its own invoice and document. Oldest first, which
            order needs attention first? Use Refresh facts after you change an invoice or open a
            document.
          </p>
        </div>
      </div>
      <div className="table-tools">
        <label className="field">
          Product
          <select value={productId} onChange={(e) => setSelected(Number(e.target.value))}>
            {items.map((item) => (
              <option key={item.productId} value={item.productId}>
                {sku(item.productId)} · {item.name}
              </option>
            ))}
          </select>
        </label>
        <button className="text-button" onClick={() => setRevision((value) => value + 1)}>
          Refresh facts
        </button>
      </div>
      <Snapshot
        key={`${replica}-${productId}-${revision}`}
        replica={replica}
        productId={productId}
      />
    </section>
  )
}
