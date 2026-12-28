import { useState, useMemo } from 'react';
import { X, Plus, Minus, Check } from 'lucide-react';
import { COMMON_ADDONS } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import VegBadge from './VegBadge';

export default function ItemModal({ item, onClose }) {
  const { addToCart } = useStore();
  const [sizeIdx, setSizeIdx] = useState(0);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [notes, setNotes] = useState('');
  const [qty, setQty] = useState(1);

  const basePrice = item.sizes?.length
    ? item.sizes[sizeIdx].price
    : item.price;

  const addonsTotal = useMemo(
    () => selectedAddons.reduce((sum, a) => sum + a.price, 0),
    [selectedAddons]
  );

  const unitPrice = basePrice + addonsTotal;

  const toggleAddon = (addon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const handleAdd = () => {
    addToCart({
      id: item.id,
      name: item.name,
      image: item.image,
      sizeLabel: item.sizes?.length ? item.sizes[sizeIdx].label : '',
      addons: selectedAddons,
      notes: notes.trim(),
      unitPrice,
      qty,
    });
    onClose();
  };

  return (
    <div className="backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={`Customize ${item.name}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="item-modal-hero">
          <img src={item.image} alt={item.name} />
          <button
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close"
            style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(255,255,255,0.92)' }}
          >
            <X size={18} />
          </button>
          <span className="badge-rating" style={{ bottom: 12, right: 14 }}>
            ★ {item.rating.toFixed(1)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <VegBadge />
          <span className="badge-soft-dark">{item.category}</span>
          {item.special && <span className="badge-soft-amber">★ Chef&apos;s Special</span>}
        </div>

        <h3 className="modal-title" style={{ fontSize: 24, marginBottom: 6 }}>
          {item.name}
        </h3>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.55, marginBottom: 18 }}>
          {item.description}
        </p>

        {item.sizes?.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <span className="drawer-label">Choose Size *</span>
            <div className="option-grid">
              {item.sizes.map((s, idx) => (
                <button
                  key={s.label}
                  type="button"
                  className={`size-option-btn ${sizeIdx === idx ? 'active' : ''}`}
                  onClick={() => setSizeIdx(idx)}
                >
                  <div style={{ fontWeight: 800, fontSize: 13 }}>{s.label}</div>
                  <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>
                    ₹{s.price}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginBottom: 16 }}>
          <span className="drawer-label">Extra Add-ons (Optional)</span>
          {COMMON_ADDONS.map((addon) => {
            const checked = selectedAddons.some((a) => a.id === addon.id);
            return (
              <div
                key={addon.id}
                className={`addon-row ${checked ? 'checked' : ''}`}
                onClick={() => toggleAddon(addon)}
                role="checkbox"
                aria-checked={checked}
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && toggleAddon(addon)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <span
                    style={{
                      width: 19,
                      height: 19,
                      borderRadius: 6,
                      border: `1.5px solid ${checked ? 'var(--terracotta)' : 'var(--border-strong)'}`,
                      background: checked ? 'var(--terracotta)' : '#fff',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {checked && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{addon.name}</span>
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--terracotta)' }}>
                  +₹{addon.price}
                </span>
              </div>
            );
          })}
        </div>

        <div className="field-group" style={{ marginBottom: 18 }}>
          <label className="drawer-label" htmlFor="cooking-notes">
            Cooking Notes
          </label>
          <input
            id="cooking-notes"
            className="field-input"
            placeholder="e.g. Less spicy, extra oregano, well baked..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="qty-stepper" style={{ padding: '7px 10px', gap: 12 }}>
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
              <Minus size={14} />
            </button>
            <strong style={{ fontSize: 15, minWidth: 16, textAlign: 'center' }}>{qty}</strong>
            <button type="button" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
              <Plus size={14} />
            </button>
          </div>

          <button
            id="item-add-to-bag-btn"
            className="btn-block-primary"
            disabled={!item.inStock}
            onClick={handleAdd}
          >
            {item.inStock ? `Add to Bag — ₹${unitPrice * qty}` : 'Currently Out of Stock'}
          </button>
        </div>
      </div>
    </div>
  );
}
