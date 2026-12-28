import { useState, useEffect } from 'react';
import { X, Plus, Minus, QrCode, CheckCircle2 } from 'lucide-react';
import QRCode from 'qrcode';
import { useStore } from '../context/StoreContext';

const ORDER_MODES = [
  { id: 'Dine-In', title: 'Dine-In', sub: 'At Table', headerSub: 'Dine-In Table Service' },
  { id: 'Pickup', title: 'Pickup', sub: 'Takeaway', headerSub: 'Quick Counter Pickup' },
  { id: 'Delivery', title: 'Delivery', sub: 'Home Drop', headerSub: 'Fast Home Delivery' },
];

export default function CartDrawer({ open, onClose, onOrderPlaced }) {
  const {
    data,
    cart,
    updateCartQty,
    clearCart,
    customerProfile,
    appliedCouponCode,
    applyCoupon,
    computeTotals,
    placeOrder,
    addToast,
  } = useStore();

  const [mode, setMode] = useState('Dine-In');
  const [promoInput, setPromoInput] = useState(appliedCouponCode || '');
  const [name, setName] = useState(customerProfile.name || '');
  const [phone, setPhone] = useState(customerProfile.phone || '');
  const [table, setTable] = useState(customerProfile.table || '');
  const [address, setAddress] = useState(customerProfile.address || '');
  const [paymentMode, setPaymentMode] = useState('CASH');
  const [utr, setUtr] = useState('');
  const [upiQrUrl, setUpiQrUrl] = useState('');

  useEffect(() => {
    setPromoInput(appliedCouponCode || '');
  }, [appliedCouponCode]);

  useEffect(() => {
    if (customerProfile.table && !table) {
      setTable(customerProfile.table);
    }
  }, [customerProfile.table, table]);

  const totals = computeTotals(mode);

  useEffect(() => {
    if (paymentMode === 'UPI' && totals.total > 0) {
      const upiLink = `upi://pay?pa=${encodeURIComponent(data.brand.upiId)}&pn=${encodeURIComponent(
        data.brand.name
      )}&am=${totals.total}&cu=INR`;
      QRCode.toDataURL(upiLink, { width: 150, margin: 1 })
        .then(setUpiQrUrl)
        .catch(() => setUpiQrUrl(''));
    }
  }, [paymentMode, totals.total, data.brand.upiId, data.brand.name]);

  if (!open) return null;

  const activeModeObj = ORDER_MODES.find((m) => m.id === mode);

  const handleCheckout = () => {
    if (!cart.length) {
      addToast('Add at least one pure veg dish first!', 'error');
      return;
    }
    if (!name.trim() || phone.trim().length < 10) {
      addToast('Please enter valid Name & 10-digit Mobile Number', 'error');
      return;
    }
    if (mode === 'Dine-In' && !table) {
      addToast('Please select your Table Number', 'error');
      return;
    }
    if (mode === 'Delivery' && !address.trim()) {
      addToast('Please enter your Delivery Address', 'error');
      return;
    }
    const order = placeOrder({
      mode,
      name,
      phone,
      table,
      address,
      paymentMode,
      utr,
    });
    onClose();
    if (onOrderPlaced) onOrderPlaced(order);
  };

  return (
    <div className="backdrop backdrop-right" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <div className="drawer-title">Your Order Bag</div>
            <div className="drawer-sub">{activeModeObj?.headerSub}</div>
          </div>
          <div className="drawer-head-actions">
            {cart.length > 0 && (
              <button className="btn-clear-bag" onClick={clearCart}>
                Clear
              </button>
            )}
            <button className="drawer-close" onClick={onClose} aria-label="Close bag">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div className="drawer-empty">
              Your order bag is empty. Add pure veg dishes from the menu!
            </div>
          ) : (
            <div style={{ marginBottom: 16 }}>
              {cart.map((item) => (
                <div key={item.key} className="cart-item-row">
                  <img src={item.image} alt={item.name} className="cart-item-thumb" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--espresso)' }}>
                      {item.name}
                    </div>
                    {(item.sizeLabel || item.addons?.length > 0) && (
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                        {[item.sizeLabel, ...(item.addons || []).map((a) => a.name)]
                          .filter(Boolean)
                          .join(' • ')}
                      </div>
                    )}
                    {item.notes && (
                      <div style={{ fontSize: 11, color: 'var(--terracotta-dark)', fontStyle: 'italic', marginTop: 2 }}>
                        Note: {item.notes}
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                      <strong style={{ fontSize: 13.5 }}>
                        ₹{item.unitPrice * item.qty}
                      </strong>
                      <div className="qty-stepper">
                        <button type="button" onClick={() => updateCartQty(item.key, -1)} aria-label="Decrease">
                          <Minus size={12} />
                        </button>
                        <strong style={{ fontSize: 12.5, minWidth: 14, textAlign: 'center' }}>
                          {item.qty}
                        </strong>
                        <button type="button" onClick={() => updateCartQty(item.key, 1)} aria-label="Increase">
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <span className="drawer-label">Choose Order Mode *</span>
          <div className="mode-grid">
            {ORDER_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`mode-card ${mode === m.id ? 'active' : ''}`}
                onClick={() => setMode(m.id)}
              >
                <strong>{m.title}</strong>
                <span>{m.sub}</span>
              </button>
            ))}
          </div>

          <div className="promo-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="field-label">Apply Promo Code</span>
              {totals.activeCoupon && (
                <span className="badge-soft-green" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle2 size={11} /> {totals.activeCoupon.code} Applied
                </span>
              )}
            </div>
            <div className="promo-box-row">
              <input
                className="field-input"
                style={{ background: '#fff', padding: '10px 12px', textTransform: 'uppercase' }}
                placeholder="ENTER FIRST01"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button
                type="button"
                className="btn-apply-dark"
                onClick={() => applyCoupon(promoInput)}
              >
                Apply
              </button>
            </div>
          </div>

          <span className="drawer-label">Customer Details</span>
          <div className="field-group">
            <input
              className="field-input"
              placeholder="Your Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="field-group">
            <input
              className="field-input"
              placeholder="10-Digit Mobile Number *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          {mode === 'Dine-In' && (
            <div className="field-group" style={{ marginBottom: 16 }}>
              <select
                className="field-select"
                value={table}
                onChange={(e) => setTable(e.target.value)}
              >
                <option value="">Select Table Number *</option>
                {data.tables.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name} ({t.zone} • {t.seats} seats)
                  </option>
                ))}
              </select>
            </div>
          )}

          {mode === 'Delivery' && (
            <div className="field-group" style={{ marginBottom: 16 }}>
              <textarea
                className="field-textarea"
                style={{ minHeight: 68 }}
                placeholder="House / Street / Landmark for Home Delivery *"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          )}

          <span className="drawer-label">Payment Method</span>
          <div className="payment-grid">
            <button
              type="button"
              className={`payment-card ${paymentMode === 'UPI' ? 'active' : ''}`}
              onClick={() => setPaymentMode('UPI')}
            >
              <span className="radio-dot" />
              <div>
                <div style={{ fontWeight: 800, fontSize: 13 }}>Pay Online via UPI</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  QR / GPay / PhonePe / Paytm
                </div>
              </div>
            </button>
            <button
              type="button"
              className={`payment-card ${paymentMode === 'CASH' ? 'active' : ''}`}
              onClick={() => setPaymentMode('CASH')}
            >
              <span className="radio-dot" />
              <div>
                <div style={{ fontWeight: 800, fontSize: 13 }}>Cash / Pay at Counter</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  Pay at Counter / COD
                </div>
              </div>
            </button>
          </div>

          {paymentMode === 'UPI' && (
            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #dbe4ee',
                borderRadius: 14,
                padding: 12,
                textAlign: 'center',
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 800, marginBottom: 8 }}>
                <QrCode size={15} /> Scan UPI QR — {data.brand.upiId}
              </div>
              {upiQrUrl && (
                <img
                  src={upiQrUrl}
                  alt="UPI Payment QR"
                  style={{ width: 132, height: 132, margin: '0 auto 8px', borderRadius: 10, border: '1px solid #e2e8f0' }}
                />
              )}
              <input
                className="field-input"
                style={{ background: '#fff', fontSize: 12.5, padding: '9px 12px' }}
                placeholder="Optional: Enter 12-digit UPI UTR Ref"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
              />
            </div>
          )}

          <div className="bill-summary">
            <div className="bill-row">
              <span>Subtotal</span>
              <strong>₹{totals.subtotal}</strong>
            </div>
            {totals.discount > 0 && (
              <div className="bill-row discount">
                <span>Discount ({totals.activeCoupon?.code})</span>
                <span>−₹{totals.discount}</span>
              </div>
            )}
            <div className="bill-row">
              <span>Delivery Fee</span>
              <strong>₹{totals.deliveryFee}</strong>
            </div>
            {data.brand.gstEnabled && (
              <div className="bill-row">
                <span>GST ({data.brand.gstPercent}%)</span>
                <strong>₹{totals.gstAmount}</strong>
              </div>
            )}
            <div className="bill-row total">
              <span>Total Payable</span>
              <span className="amount">₹{totals.total}</span>
            </div>
          </div>
        </div>

        <div className="drawer-foot">
          <button
            id="place-order-now-btn"
            className="btn-block-primary"
            onClick={handleCheckout}
          >
            Place Order Now
          </button>
        </div>
      </div>
    </div>
  );
}
