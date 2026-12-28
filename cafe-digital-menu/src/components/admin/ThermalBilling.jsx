import { useState, useMemo } from 'react';
import { Printer, CheckCircle2, FileDown, Settings2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function ThermalBilling({ onEditOrder }) {
  const { data, settleOrderPayment, updateBrand } = useStore();
  const [dateFilter, setDateFilter] = useState('');
  const [selectedId, setSelectedId] = useState(data.orders[0]?.id || '');
  const [format, setFormat] = useState('thermal'); // 'thermal' | 'a4'
  const [showGstConfig, setShowGstConfig] = useState(false);

  const filteredOrders = useMemo(() => {
    if (!dateFilter) return data.orders;
    return data.orders.filter((o) => o.dateLabel === dateFilter);
  }, [data.orders, dateFilter]);

  const activeOrder =
    filteredOrders.find((o) => o.id === selectedId) || filteredOrders[0] || null;

  const gstCalc = useMemo(() => {
    if (!activeOrder) return { taxable: 0, gst: 0, grand: 0 };
    const taxable = Math.max(0, activeOrder.subtotal - (activeOrder.discount || 0));
    const gst = data.brand.gstEnabled
      ? Math.round((taxable * data.brand.gstPercent) / 100)
      : 0;
    return {
      taxable,
      gst,
      grand: taxable + (activeOrder.deliveryFee || 0) + gst,
    };
  }, [activeOrder, data.brand.gstEnabled, data.brand.gstPercent]);

  const handlePrint = (targetFormat) => {
    setFormat(targetFormat);
    setTimeout(() => window.print(), 120);
  };

  return (
    <div className="admin-card">
      <div
        className="billing-toolbar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 16,
          paddingBottom: 14,
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>
            Thermal Billing &amp; A4 Invoices
          </h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
            Select an order on the left to preview or print an 80mm thermal slip, A4 invoice, or save as PDF.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="badge-soft-dark">
            GST {data.brand.gstEnabled ? `ON (${data.brand.gstPercent}%)` : 'OFF (₹0)'}
          </span>
          <button
            className="btn-admin-outline"
            onClick={() => setShowGstConfig((v) => !v)}
          >
            <Settings2 size={14} /> Configure GST
          </button>
        </div>
      </div>

      {showGstConfig && (
        <div
          className="billing-toolbar"
          style={{
            background: 'var(--surface-soft)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            flexWrap: 'wrap',
            marginBottom: 14,
          }}
        >
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={data.brand.gstEnabled}
              onChange={(e) => updateBrand({ gstEnabled: e.target.checked })}
            />
            Enable GST on bills
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
            GST Rate %
            <input
              type="number"
              className="field-input"
              style={{ width: 76, padding: '6px 10px' }}
              min={0}
              max={28}
              value={data.brand.gstPercent}
              onChange={(e) =>
                updateBrand({ gstPercent: Number(e.target.value) || 0 })
              }
            />
          </label>
        </div>
      )}

      <div className="billing-split">
        {/* Left Orders List */}
        <div className="billing-list-col">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: 13.5 }}>Orders List</strong>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {filteredOrders.length} order{filteredOrders.length === 1 ? '' : 's'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            <input
              type="date"
              className="field-input"
              style={{ padding: '7px 10px', fontSize: 12.5 }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
            <button
              className="btn-admin-outline"
              style={{ fontSize: 11.5, padding: '6px 10px', whiteSpace: 'nowrap' }}
              onClick={() => setDateFilter('')}
            >
              All Dates
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 500, overflowY: 'auto' }}>
            {filteredOrders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => setSelectedId(ord.id)}
                style={{
                  textAlign: 'left',
                  padding: '11px 12px',
                  borderRadius: 13,
                  border: `1.5px solid ${
                    activeOrder?.id === ord.id ? 'var(--terracotta)' : 'var(--border)'
                  }`,
                  background:
                    activeOrder?.id === ord.id ? 'var(--terracotta-soft)' : 'var(--surface-soft)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 12.5 }}>
                  <span>#{ord.id}</span>
                  <span style={{ color: 'var(--terracotta)' }}>₹{ord.total}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {ord.customerName} • {ord.timeLabel}
                </div>
                <div style={{ display: 'flex', gap: 5, marginTop: 6 }}>
                  <span className={ord.paymentStatus === 'Paid' ? 'badge-soft-green' : 'badge-soft-amber'}>
                    {ord.paymentStatus === 'Paid' ? 'PAID' : 'PENDING VERIFY'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Receipt / Invoice Preview */}
        <div>
          {!activeOrder ? (
            <div className="drawer-empty">No order selected.</div>
          ) : (
            <>
              <div
                className="billing-toolbar"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div>
                  <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 800 }}>
                    {format === 'thermal' ? '80mm Thermal Slip Preview' : 'A4 Tax Invoice Preview'}
                  </h4>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    Bill #{activeOrder.id} • {activeOrder.customerName} • {activeOrder.timeLabel}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className={format === 'thermal' ? 'btn-admin-dark' : 'btn-admin-outline'}
                    onClick={() => setFormat('thermal')}
                  >
                    80mm Thermal
                  </button>
                  <button
                    className={format === 'a4' ? 'btn-admin-dark' : 'btn-admin-outline'}
                    onClick={() => setFormat('a4')}
                  >
                    A4 Invoice
                  </button>
                </div>
              </div>

              <div
                className="billing-toolbar"
                style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}
              >
                <button className="btn-admin-outline" onClick={() => onEditOrder(activeOrder)}>
                  Edit Items / Modify Order
                </button>
                {activeOrder.paymentStatus !== 'Paid' && (
                  <button
                    className="btn-admin-green"
                    onClick={() => settleOrderPayment(activeOrder.id)}
                  >
                    <CheckCircle2 size={14} /> Confirm / Settle Payment
                  </button>
                )}
                <button className="btn-admin-dark" onClick={() => handlePrint('thermal')}>
                  <Printer size={14} /> Print 80mm Thermal
                </button>
                <button className="btn-admin-outline" onClick={() => handlePrint('a4')}>
                  <Printer size={14} /> Print A4 Invoice
                </button>
                <button className="btn-admin-orange" onClick={() => handlePrint(format)}>
                  <FileDown size={14} /> Save as PDF
                </button>
              </div>

              {format === 'thermal' ? (
                <div className="thermal-paper">
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: 1 }}>
                      {data.brand.name.toUpperCase()} CAFE
                    </div>
                    <div>100% PURE VEGETARIAN KITCHEN</div>
                    <div>{data.brand.address}</div>
                    <div>Ph: {data.brand.phone}</div>
                    <div>{data.brand.fssaiLine}</div>
                  </div>
                  <div className="thermal-divider" />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>BILL NO: #{activeOrder.id}</span>
                    <span>{activeOrder.mode.toUpperCase()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>DATE: {activeOrder.dateLabel}</span>
                    <span>{activeOrder.timeLabel}</span>
                  </div>
                  <div>GUEST: {activeOrder.customerName}</div>
                  <div>MOBILE: {activeOrder.phone}</div>
                  {activeOrder.table && <div>TABLE: {activeOrder.table}</div>}
                  {activeOrder.address && <div>ADDR: {activeOrder.address}</div>}
                  <div className="thermal-divider" />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>ITEM</span>
                    <span>QTY x RATE = AMT</span>
                  </div>
                  <div className="thermal-divider" />
                  {activeOrder.items.map((it, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 4 }}>
                      <span style={{ flex: 1 }}>{it.name}</span>
                      <span style={{ whiteSpace: 'nowrap' }}>
                        {it.qty} {it.price} {(it.qty * it.price).toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <div className="thermal-divider" />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Subtotal</span>
                    <span>₹{activeOrder.subtotal.toFixed(2)}</span>
                  </div>
                  {activeOrder.discount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Discount ({activeOrder.coupon})</span>
                      <span>−₹{activeOrder.discount.toFixed(2)}</span>
                    </div>
                  )}
                  {activeOrder.deliveryFee > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Delivery Fee</span>
                      <span>₹{activeOrder.deliveryFee.toFixed(2)}</span>
                    </div>
                  )}
                  {data.brand.gstEnabled && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>GST ({data.brand.gstPercent}%)</span>
                      <span>₹{gstCalc.gst.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="thermal-divider" />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700 }}>
                    <span>GRAND TOTAL</span>
                    <span>₹{gstCalc.grand.toFixed(2)}</span>
                  </div>
                  <div className="thermal-divider" />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>PAYMENT MODE</span>
                    <span>{activeOrder.paymentMode}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>PAY STATUS</span>
                    <span>{activeOrder.paymentStatus.toUpperCase()}</span>
                  </div>
                  <div className="thermal-divider" />
                  <div style={{ textAlign: 'center', marginTop: 6 }}>
                    <div>*** THANK YOU! VISIT AGAIN ***</div>
                    <div>Freshly Baked • 100% Pure Veg</div>
                  </div>
                </div>
              ) : (
                <div className="a4-paper">
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #1a1410', paddingBottom: 14, marginBottom: 16 }}>
                    <div>
                      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 28 }}>{data.brand.name} Cafe</h2>
                      <div style={{ fontSize: 12, color: '#555' }}>{data.brand.address}</div>
                      <div style={{ fontSize: 12, color: '#555' }}>{data.brand.phone} • {data.brand.email}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 18, fontWeight: 800 }}>TAX INVOICE</div>
                      <div>Invoice #{activeOrder.id}</div>
                      <div>{activeOrder.dateLabel} • {activeOrder.timeLabel}</div>
                    </div>
                  </div>
                  <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <strong>Bill To:</strong> {activeOrder.customerName}<br />
                      <span>Mobile: {activeOrder.phone}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong>Order Mode:</strong> {activeOrder.mode}<br />
                      <span>{activeOrder.table || activeOrder.address || 'Counter Pickup'}</span>
                    </div>
                  </div>
                  <table className="admin-table" style={{ marginBottom: 18 }}>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Description</th>
                        <th style={{ textAlign: 'right' }}>Qty</th>
                        <th style={{ textAlign: 'right' }}>Rate</th>
                        <th style={{ textAlign: 'right' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeOrder.items.map((it, i) => (
                        <tr key={i}>
                          <td>{i + 1}</td>
                          <td>{it.name}</td>
                          <td style={{ textAlign: 'right' }}>{it.qty}</td>
                          <td style={{ textAlign: 'right' }}>₹{it.price.toFixed(2)}</td>
                          <td style={{ textAlign: 'right' }}>₹{(it.qty * it.price).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div style={{ marginLeft: 'auto', maxWidth: 260, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>₹{activeOrder.subtotal.toFixed(2)}</span></div>
                    {activeOrder.discount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: '#0f8a52' }}><span>Discount</span><span>−₹{activeOrder.discount.toFixed(2)}</span></div>}
                    {activeOrder.deliveryFee > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Delivery Fee</span><span>₹{activeOrder.deliveryFee.toFixed(2)}</span></div>}
                    {data.brand.gstEnabled && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>GST ({data.brand.gstPercent}%)</span><span>₹{gstCalc.gst.toFixed(2)}</span></div>}
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #1a1410', paddingTop: 8, fontSize: 17, fontWeight: 800 }}>
                      <span>Grand Total</span><span>₹{gstCalc.grand.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
