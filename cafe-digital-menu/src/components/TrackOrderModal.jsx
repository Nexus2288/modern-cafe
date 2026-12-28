import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const STEPS = ['Pending', 'Accepted', 'Preparing', 'Ready / Out', 'Completed'];

const STATUS_INDEX = {
  Pending: 0,
  Accepted: 1,
  Preparing: 2,
  'Ready / Out': 3,
  Completed: 4,
};

export default function TrackOrderModal({ open, onClose, initialQuery = '' }) {
  const { data, customerProfile } = useStore();
  const [query, setQuery] = useState(initialQuery || customerProfile.phone || '');
  const [activeQuery, setActiveQuery] = useState(initialQuery || customerProfile.phone || '');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (open) {
      const next = initialQuery || customerProfile.phone || '';
      setQuery(next);
      setActiveQuery(next);
    }
  }, [open, initialQuery, customerProfile.phone]);

  // Simulate live 5s polling indicator matching screenshot
  useEffect(() => {
    if (!open) return undefined;
    const id = setInterval(() => setTick((t) => t + 1), 5000);
    return () => clearInterval(id);
  }, [open]);

  if (!open) return null;

  const q = activeQuery.trim().toLowerCase();
  const matches = data.orders.filter((o) => {
    if (!q) return false;
    return (
      o.phone.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="backdrop" onClick={onClose}>
      <div
        className="modal-card modal-card-wide"
        role="dialog"
        aria-modal="true"
        aria-label="Live Order Tracking"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="modal-title">Live Order Tracking</h3>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <label className="field-label" htmlFor="track-query-input" style={{ display: 'block', marginBottom: 7 }}>
          Mobile Number (Default) or Order ID
        </label>
        <div className="track-input-row">
          <input
            id="track-query-input"
            className="field-input"
            style={{ background: '#fff' }}
            placeholder="e.g. 8569478569 or PB-251226-0001"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setActiveQuery(query)}
          />
          <button className="track-btn" onClick={() => setActiveQuery(query)}>
            Track
          </button>
        </div>

        <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 14 }}>
          Showing <strong>{matches.length}</strong> recent order{matches.length === 1 ? '' : 's'} for{' '}
          <strong style={{ color: 'var(--espresso)' }}>{activeQuery || '—'}</strong> • Live updates every 5s
          <span style={{ opacity: 0.4, marginLeft: 4 }}>#{tick + 1}</span>
        </div>

        {matches.length === 0 ? (
          <div className="drawer-empty" style={{ marginBottom: 0 }}>
            No orders found for &ldquo;{activeQuery}&rdquo;. Try <strong>8569478569</strong> or place a new order!
          </div>
        ) : (
          matches.map((order) => {
            const stepIdx = STATUS_INDEX[order.status] ?? 0;
            const isCancelled = order.status === 'Cancelled';
            return (
              <div key={order.id} className="track-order-card">
                <div className="track-card-top">
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--espresso)' }}>
                      #{order.id}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      {order.customerName} • {order.mode.toUpperCase()}
                      {order.table ? ` • ${order.table}` : ''}
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 17, color: 'var(--terracotta)' }}>
                    ₹{order.total}
                  </div>
                </div>

                {isCancelled ? (
                  <div className="badge-soft-red" style={{ marginBottom: 10, display: 'inline-block' }}>
                    Order Cancelled
                  </div>
                ) : (
                  <div className="track-steps">
                    {STEPS.map((label, idx) => (
                      <div key={label}>
                        <div className={`track-step-bar ${idx <= stepIdx ? 'done' : ''}`} />
                        <div className={`track-step-label ${idx === stepIdx ? 'active' : ''}`}>
                          {label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ fontSize: 12.5, color: 'var(--text)', lineHeight: 1.5 }}>
                  {order.items.map((it, i) => (
                    <div key={i}>
                      <strong>{it.qty}×</strong> {it.name} — ₹{it.price * it.qty}
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
