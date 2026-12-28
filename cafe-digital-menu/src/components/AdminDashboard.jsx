import { useState, useMemo } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Trash2,
  Plus,
  Edit3,
  MessageCircle,
  Database,
  RotateCcw,
  Download,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import ThermalBilling from './admin/ThermalBilling';
import TableQrPanel from './admin/TableQrPanel';

const ORDER_TABS = [
  'New Requests',
  'Accepted',
  'Preparing',
  'Out / Ready',
  'Done',
  'Cancelled',
  'All',
];

const TAB_TO_STATUS = {
  'New Requests': 'Pending',
  Accepted: 'Accepted',
  Preparing: 'Preparing',
  'Out / Ready': 'Ready / Out',
  Done: 'Completed',
  Cancelled: 'Cancelled',
};

const NEXT_STATUS = {
  Pending: 'Accepted',
  Accepted: 'Preparing',
  Preparing: 'Ready / Out',
  'Ready / Out': 'Completed',
};

export default function AdminDashboard({ onBackToStore, onSimulateTable }) {
  const {
    data,
    kpis,
    updateOrder,
    updateOrderStatus,
    settleOrderPayment,
    saveMenuItem,
    deleteMenuItem,
    saveCombo,
    deleteCombo,
    deleteReview,
    addExpense,
    deleteExpense,
    saveCoupon,
    deleteCoupon,
    updateCustomerUdhar,
    updateWaTemplate,
    updateBrand,
    resetDemoData,
    addToast,
  } = useStore();

  const [section, setSection] = useState('live');
  const [orderTab, setOrderTab] = useState('New Requests');
  const [editingOrder, setEditingOrder] = useState(null);
  const [partnerDrafts, setPartnerDrafts] = useState({});
  const [historySearch, setHistorySearch] = useState('');

  // Form drafts
  const [newDishOpen, setNewDishOpen] = useState(false);
  const [dishForm, setDishForm] = useState({
    id: '',
    name: '',
    category: 'Pizzas',
    price: 150,
    description: '',
    image: '/images/cheese-corn-pizza.jpg',
    special: false,
    inStock: true,
    rating: 4.8,
  });

  const [comboForm, setComboForm] = useState({
    name: '',
    subtitle: '',
    itemsText: '',
    price: 299,
    mrp: 360,
    image: '/images/gourmet-burger.jpg',
  });

  const [expForm, setExpForm] = useState({
    title: '',
    category: 'Ingredients',
    amount: '',
  });

  const [couponForm, setCouponForm] = useState({
    code: '',
    title: '',
    type: 'percent',
    value: 10,
    minOrder: 100,
  });

  const sidebarItems = [
    { id: 'live', label: 'Live Orders', count: data.orders.length },
    { id: 'history', label: 'Order History' },
    { id: 'billing', label: '80mm Thermal Billing' },
    { id: 'qr', label: 'Table QR Codes', count: data.tables.length },
    { id: 'menu', label: 'Menu & Stock', count: data.menu.length },
    { id: 'combos', label: 'Combo Packs' },
    { id: 'reviews', label: 'Guest Reviews', count: data.reviews.length },
    { id: 'expenses', label: 'Expenses' },
    { id: 'customers', label: 'Customers & Udhar', count: data.customers.length },
    { id: 'coupons', label: 'Coupons & Offers' },
    { id: 'whatsapp', label: 'WhatsApp Messages' },
    { id: 'reports', label: 'Sales & Expenses Report' },
    { id: 'design', label: 'Storefront Designs' },
    { id: 'cms', label: 'CMS, Security & Team' },
  ];

  const tabOrders = useMemo(() => {
    if (orderTab === 'All') return data.orders;
    const status = TAB_TO_STATUS[orderTab];
    return data.orders.filter((o) => o.status === status);
  }, [data.orders, orderTab]);

  const tabCount = (tab) => {
    if (tab === 'All') return data.orders.length;
    return data.orders.filter((o) => o.status === TAB_TO_STATUS[tab]).length;
  };

  const handleSavePartner = (order) => {
    const draft = partnerDrafts[order.id] || order.deliveryPartner || {};
    updateOrder(order.id, {
      deliveryPartner: { name: draft.name || '', phone: draft.phone || '' },
    });
    addToast('Delivery partner saved', 'success');
  };

  const handleOpenWaDispatch = (order) => {
    const draft = partnerDrafts[order.id] || order.deliveryPartner || {};
    const msg = `Hi ${order.customerName}, your ${data.brand.name} order #${order.id} of ₹${order.total} is out for delivery! Partner: ${draft.name || 'Assigned Rider'} (${draft.phone || data.brand.phone}).`;
    window.open(
      `https://wa.me/91${order.phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`,
      '_blank'
    );
  };

  const handleExportCsv = () => {
    const header = 'OrderID,Date,Customer,Phone,Mode,Payment,Status,Total\n';
    const rows = data.orders
      .map(
        (o) =>
          `${o.id},${o.dateLabel},"${o.customerName}",${o.phone},${o.mode},${o.paymentMode},${o.status},${o.total}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.brand.name.toLowerCase()}-orders-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('CSV report downloaded', 'success');
  };

  const openEditDish = (dish) => {
    setDishForm({ ...dish });
    setNewDishOpen(true);
  };

  const handleSaveDishSubmit = (e) => {
    e.preventDefault();
    if (!dishForm.name.trim()) return;
    saveMenuItem({
      ...dishForm,
      id: dishForm.id || `dish-${Date.now()}`,
      price: Number(dishForm.price) || 99,
      veg: true,
    });
    setNewDishOpen(false);
    setDishForm({
      id: '',
      name: '',
      category: 'Pizzas',
      price: 150,
      description: '',
      image: '/images/cheese-corn-pizza.jpg',
      special: false,
      inStock: true,
      rating: 4.8,
    });
  };

  // Report stats
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const chartData = weekDays.map((day, idx) => ({
    day,
    sales: idx === 6 ? Math.max(kpis.completedSales, 360) : [480, 720, 560, 610, 940, 1180][idx],
    exp: idx === 6 ? Math.min(kpis.totalExpenses, 730) : [210, 320, 190, 260, 410, 520][idx],
  }));
  const maxBar = Math.max(...chartData.map((d) => Math.max(d.sales, d.exp)), 100);

  return (
    <div className="admin-shell">
      {/* Top Admin Header */}
      <div className="admin-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn-admin-outline" onClick={onBackToStore}>
            <ArrowLeft size={15} /> Storefront
          </button>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 800 }}>
              {data.brand.name} Owner Dashboard
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              Real-time synced with Digital Menu via LocalStorage + Cookies
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="demo-mode-badge">
            <Database size={13} /> Frontend Demo Mode (No DB Yet)
          </span>
          <button
            className={data.brand.storeOpen ? 'btn-admin-green' : 'btn-admin-red'}
            onClick={() => updateBrand({ storeOpen: !data.brand.storeOpen })}
          >
            {data.brand.storeOpen ? 'Store Open' : 'Store Closed'}
          </button>
        </div>
      </div>

      {/* 5-Card KPI Strip matching Screenshot 11 */}
      <div className="kpi-strip">
        <div className="kpi-card">
          <div className="kpi-label">New Requests</div>
          <div className="kpi-val orange">{kpis.newRequests}</div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-label">Completed Sales</div>
          <div className="kpi-val green">₹{kpis.completedSales}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Expenses</div>
          <div className="kpi-val">₹{kpis.totalExpenses}</div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-label">Net Profit</div>
          <div className={`kpi-val ${kpis.netProfit >= 0 ? 'green' : 'red'}`}>
            ₹{kpis.netProfit}
          </div>
        </div>
        <div className="kpi-card rose">
          <div className="kpi-label">Pending Udhar</div>
          <div className="kpi-val red">₹{kpis.pendingUdhar}</div>
        </div>
      </div>

      {/* Main Sidebar + Panel Layout */}
      <div className="admin-body-grid">
        <aside className="admin-sidebar" aria-label="Control Menu">
          <div className="sidebar-kicker">Control Menu</div>
          {sidebarItems.map((it) => (
            <button
              key={it.id}
              className={`sidebar-item ${section === it.id ? 'active' : ''}`}
              onClick={() => setSection(it.id)}
            >
              <span>{it.label}</span>
              {it.count !== undefined && (
                <span className="sidebar-badge">{it.count}</span>
              )}
            </button>
          ))}
        </aside>

        <section className="admin-panel">
          {/* 1. LIVE ORDERS */}
          {section === 'live' && (
            <>
              <div className="admin-tabs">
                {ORDER_TABS.map((tab) => (
                  <button
                    key={tab}
                    className={`admin-tab ${orderTab === tab ? 'active' : ''}`}
                    onClick={() => setOrderTab(tab)}
                  >
                    {tab} ({tabCount(tab)})
                  </button>
                ))}
              </div>

              {tabOrders.length === 0 ? (
                <div className="admin-card drawer-empty" style={{ marginBottom: 0 }}>
                  No orders in <strong>{orderTab}</strong> right now.
                </div>
              ) : (
                <div className="orders-grid">
                  {tabOrders.map((order) => {
                    const pDraft = partnerDrafts[order.id] || order.deliveryPartner || {};
                    const nextSt = NEXT_STATUS[order.status];
                    return (
                      <div key={order.id} className="admin-order-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                              <strong style={{ fontSize: 15 }}>#{order.id}</strong>
                              <span className="badge-soft-dark">{order.paymentMode}</span>
                              <span className={order.paymentStatus === 'Paid' ? 'badge-soft-green' : 'badge-soft-amber'}>
                                {order.paymentStatus === 'Paid'
                                  ? '✓ Paid'
                                  : '⏳ Payment Pending Verification'}
                              </span>
                            </div>
                            <div style={{ fontSize: 12.5, marginTop: 4, color: 'var(--text-muted)' }}>
                              <strong style={{ color: 'var(--espresso)' }}>{order.customerName}</strong> •{' '}
                              <span style={{ color: 'var(--terracotta)', fontWeight: 700 }}>{order.phone}</span>
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              {order.mode.toUpperCase()}
                              {order.table ? `: ${order.table}` : ''}
                              {order.address ? `: ${order.address}` : ''}
                            </div>
                            {order.utr && (
                              <div style={{ fontSize: 11.5, color: '#2563eb', fontWeight: 700, marginTop: 2 }}>
                                UPI UTR: {order.utr}
                              </div>
                            )}
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--terracotta)' }}>
                              ₹{order.total}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-soft)' }}>
                              {order.status}
                            </div>
                          </div>
                        </div>

                        <div style={{ background: 'var(--surface-soft)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px 12px', fontSize: 12.5 }}>
                          {order.items.map((it, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                              <span>
                                <strong>{it.qty}×</strong> {it.name}
                              </span>
                              <span>₹{it.qty * it.price}</span>
                            </div>
                          ))}
                        </div>

                        {order.mode === 'Delivery' && (
                          <div style={{ background: 'var(--bg-cream)', borderRadius: 12, padding: 10 }}>
                            <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 6 }}>
                              DELIVERY PARTNER
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 6 }}>
                              <input
                                className="field-input"
                                style={{ padding: '7px 10px', fontSize: 12, background: '#fff' }}
                                placeholder="Partner Name"
                                value={pDraft.name || ''}
                                onChange={(e) =>
                                  setPartnerDrafts((prev) => ({
                                    ...prev,
                                    [order.id]: { ...pDraft, name: e.target.value },
                                  }))
                                }
                              />
                              <input
                                className="field-input"
                                style={{ padding: '7px 10px', fontSize: 12, background: '#fff' }}
                                placeholder="Partner Mobile"
                                value={pDraft.phone || ''}
                                onChange={(e) =>
                                  setPartnerDrafts((prev) => ({
                                    ...prev,
                                    [order.id]: { ...pDraft, phone: e.target.value },
                                  }))
                                }
                              />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                              <button
                                className="btn-admin-outline"
                                style={{ padding: '7px 10px', fontSize: 12 }}
                                onClick={() => handleSavePartner(order)}
                              >
                                Save Partner
                              </button>
                              <button
                                className="btn-admin-green"
                                style={{ padding: '7px 10px', fontSize: 12 }}
                                onClick={() => handleOpenWaDispatch(order)}
                              >
                                <MessageCircle size={13} /> WA Dispatch
                              </button>
                            </div>
                          </div>
                        )}

                        {order.paymentStatus !== 'Paid' && (
                          <button
                            className="btn-admin-green"
                            onClick={() => settleOrderPayment(order.id)}
                          >
                            <CheckCircle2 size={15} /> Confirm / Settle Payment
                          </button>
                        )}

                        <button
                          className="btn-admin-outline"
                          onClick={() => setEditingOrder({ ...order })}
                        >
                          <Edit3 size={14} /> Edit Items / Modify Order
                        </button>

                        {order.status !== 'Completed' && order.status !== 'Cancelled' && (
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                            {nextSt && (
                              <button
                                className="btn-admin-green"
                                onClick={() => updateOrderStatus(order.id, nextSt)}
                              >
                                {order.status === 'Pending'
                                  ? 'Accept Order'
                                  : `Mark ${nextSt}`}
                              </button>
                            )}
                            <button
                              className="btn-admin-red"
                              onClick={() => updateOrderStatus(order.id, 'Cancelled')}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* 2. ORDER HISTORY */}
          {section === 'history' && (
            <div className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>Order History</h3>
                <input
                  className="field-input"
                  style={{ maxWidth: 260, padding: '8px 12px', fontSize: 13 }}
                  placeholder="Search ID, name or phone…"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                />
              </div>
              <div className="table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Mode</th>
                      <th>Payment</th>
                      <th>Status</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.orders
                      .filter((o) => {
                        const q = historySearch.toLowerCase();
                        return (
                          !q ||
                          o.id.toLowerCase().includes(q) ||
                          o.customerName.toLowerCase().includes(q) ||
                          o.phone.includes(q)
                        );
                      })
                      .map((o) => (
                        <tr key={o.id}>
                          <td><strong>#{o.id}</strong><div style={{ fontSize: 11, color: 'var(--text-soft)' }}>{o.dateLabel} • {o.timeLabel}</div></td>
                          <td>{o.customerName}<div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{o.phone}</div></td>
                          <td>{o.mode}{o.table ? ` (${o.table})` : ''}</td>
                          <td><span className={o.paymentStatus === 'Paid' ? 'badge-soft-green' : 'badge-soft-amber'}>{o.paymentMode} • {o.paymentStatus}</span></td>
                          <td><span className="badge-soft-dark">{o.status}</span></td>
                          <td><strong style={{ color: 'var(--terracotta)' }}>₹{o.total}</strong></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. THERMAL BILLING */}
          {section === 'billing' && (
            <ThermalBilling onEditOrder={(ord) => setEditingOrder({ ...ord })} />
          )}

          {/* 4. TABLE QR CODES */}
          {section === 'qr' && (
            <TableQrPanel onSimulateScan={onSimulateTable} />
          )}

          {/* 5. MENU & STOCK */}
          {section === 'menu' && (
            <div className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>
                  Menu &amp; Stock ({data.menu.length})
                </h3>
                <button
                  className="btn-admin-orange"
                  onClick={() => {
                    setDishForm({
                      id: '',
                      name: '',
                      category: 'Pizzas',
                      price: 150,
                      description: '',
                      image: '/images/cheese-corn-pizza.jpg',
                      special: false,
                      inStock: true,
                      rating: 4.8,
                    });
                    setNewDishOpen(true);
                  }}
                >
                  <Plus size={15} /> Add New Dish
                </button>
              </div>
              <div className="table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Dish</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Special</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.menu.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <img
                              src={item.image}
                              alt={item.name}
                              style={{ width: 44, height: 34, borderRadius: 8, objectFit: 'cover' }}
                            />
                            <strong>{item.name}</strong>
                          </div>
                        </td>
                        <td>{item.category}</td>
                        <td><strong>₹{item.price}</strong></td>
                        <td>
                          <button
                            className={item.special ? 'badge-soft-amber' : 'badge-soft-dark'}
                            onClick={() => saveMenuItem({ ...item, special: !item.special })}
                          >
                            {item.special ? '★ Special' : 'Regular'}
                          </button>
                        </td>
                        <td>
                          <button
                            className={item.inStock ? 'badge-soft-green' : 'badge-soft-red'}
                            onClick={() => saveMenuItem({ ...item, inStock: !item.inStock })}
                          >
                            {item.inStock ? 'In Stock' : 'Out of Stock'}
                          </button>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn-admin-outline" style={{ padding: '5px 9px' }} onClick={() => openEditDish(item)}>
                              <Edit3 size={13} />
                            </button>
                            <button className="btn-admin-red" style={{ padding: '5px 9px' }} onClick={() => deleteMenuItem(item.id)}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. COMBO PACKS */}
          {section === 'combos' && (
            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, marginBottom: 14 }}>Combo Packs</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!comboForm.name.trim()) return;
                  saveCombo({
                    ...comboForm,
                    id: `combo-${Date.now()}`,
                    price: Number(comboForm.price),
                    mrp: Number(comboForm.mrp),
                    active: true,
                  });
                  setComboForm({ name: '', subtitle: '', itemsText: '', price: 299, mrp: 360, image: '/images/gourmet-burger.jpg' });
                }}
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8, marginBottom: 18, background: 'var(--surface-soft)', padding: 12, borderRadius: 14, border: '1px solid var(--border)' }}
              >
                <input className="field-input" placeholder="Combo Name *" value={comboForm.name} onChange={(e) => setComboForm({ ...comboForm, name: e.target.value })} />
                <input className="field-input" placeholder="Subtitle" value={comboForm.subtitle} onChange={(e) => setComboForm({ ...comboForm, subtitle: e.target.value })} />
                <input className="field-input" placeholder="Items included" value={comboForm.itemsText} onChange={(e) => setComboForm({ ...comboForm, itemsText: e.target.value })} />
                <input type="number" className="field-input" placeholder="Offer Price" value={comboForm.price} onChange={(e) => setComboForm({ ...comboForm, price: e.target.value })} />
                <input type="number" className="field-input" placeholder="MRP" value={comboForm.mrp} onChange={(e) => setComboForm({ ...comboForm, mrp: e.target.value })} />
                <button type="submit" className="btn-admin-orange"><Plus size={14} /> Add Combo</button>
              </form>

              <div className="orders-grid">
                {data.combos.map((c) => (
                  <div key={c.id} className="admin-order-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{c.name}</strong>
                      <span style={{ color: 'var(--terracotta)', fontWeight: 800 }}>₹{c.price} <s style={{ color: 'var(--text-soft)', fontSize: 12 }}>₹{c.mrp}</s></span>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{c.itemsText}</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className={c.active ? 'btn-admin-green' : 'btn-admin-outline'} onClick={() => saveCombo({ ...c, active: !c.active })}>
                        {c.active ? 'Active on Menu' : 'Hidden'}
                      </button>
                      <button className="btn-admin-red" onClick={() => deleteCombo(c.id)}><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. GUEST REVIEWS */}
          {section === 'reviews' && (
            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, marginBottom: 14 }}>Guest Reviews ({data.reviews.length})</h3>
              <div className="orders-grid">
                {data.reviews.map((r) => (
                  <div key={r.id} className="admin-order-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong>{r.name}</strong>
                      <span style={{ color: '#f59e0b' }}>{'★'.repeat(r.rating)}</span>
                    </div>
                    <div className="badge-soft-amber" style={{ alignSelf: 'flex-start' }}>{r.dish}</div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>&ldquo;{r.quote}&rdquo;</p>
                    <button className="btn-admin-red" style={{ alignSelf: 'flex-start' }} onClick={() => deleteReview(r.id)}>
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. EXPENSES */}
          {section === 'expenses' && (
            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, marginBottom: 14 }}>Daily Expenses</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!expForm.title.trim() || !expForm.amount) return;
                  addExpense({
                    title: expForm.title.trim(),
                    category: expForm.category,
                    amount: Number(expForm.amount),
                    date: new Date().toISOString().slice(0, 10),
                  });
                  setExpForm({ title: '', category: 'Ingredients', amount: '' });
                }}
                style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 8, marginBottom: 16 }}
              >
                <input className="field-input" placeholder="Expense description (e.g. Cheese blocks)" value={expForm.title} onChange={(e) => setExpForm({ ...expForm, title: e.target.value })} />
                <select className="field-select" value={expForm.category} onChange={(e) => setExpForm({ ...expForm, category: e.target.value })}>
                  <option>Ingredients</option>
                  <option>Packaging</option>
                  <option>Gas / Utility</option>
                  <option>Staff</option>
                  <option>Other</option>
                </select>
                <input type="number" className="field-input" placeholder="₹ Amount" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} />
                <button type="submit" className="btn-admin-orange"><Plus size={14} /> Add</button>
              </form>
              <div className="table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr><th>Date</th><th>Title</th><th>Category</th><th>Amount</th><th /></tr>
                  </thead>
                  <tbody>
                    {data.expenses.map((ex) => (
                      <tr key={ex.id}>
                        <td>{ex.date}</td>
                        <td><strong>{ex.title}</strong></td>
                        <td><span className="badge-soft-dark">{ex.category}</span></td>
                        <td><strong>₹{ex.amount}</strong></td>
                        <td><button className="btn-admin-red" style={{ padding: '5px 8px' }} onClick={() => deleteExpense(ex.id)}><Trash2 size={13} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 9. CUSTOMERS & UDHAR */}
          {section === 'customers' && (
            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, marginBottom: 14 }}>Customers &amp; Udhar Ledger</h3>
              <div className="table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr><th>Name</th><th>Mobile</th><th>Orders</th><th>Total Spent</th><th>Pending Udhar</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {data.customers.map((c) => (
                      <tr key={c.id}>
                        <td><strong>{c.name}</strong></td>
                        <td>{c.phone}</td>
                        <td>{c.orders}</td>
                        <td>₹{c.spent}</td>
                        <td><strong style={{ color: c.udhar > 0 ? 'var(--red)' : 'var(--green)' }}>₹{c.udhar}</strong></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn-admin-outline" style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={() => updateCustomerUdhar(c.id, c.udhar + 100)}>+₹100</button>
                            {c.udhar > 0 && (
                              <button className="btn-admin-green" style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={() => updateCustomerUdhar(c.id, 0)}>Settle</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 10. COUPONS & OFFERS */}
          {section === 'coupons' && (
            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, marginBottom: 14 }}>Coupons &amp; Offers</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!couponForm.code.trim()) return;
                  saveCoupon({ ...couponForm, value: Number(couponForm.value), minOrder: Number(couponForm.minOrder), active: true });
                  setCouponForm({ code: '', title: '', type: 'percent', value: 10, minOrder: 100 });
                }}
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8, marginBottom: 16 }}
              >
                <input className="field-input" style={{ textTransform: 'uppercase' }} placeholder="CODE" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })} />
                <input className="field-input" placeholder="Offer title" value={couponForm.title} onChange={(e) => setCouponForm({ ...couponForm, title: e.target.value })} />
                <select className="field-select" value={couponForm.type} onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}>
                  <option value="percent">% Off</option>
                  <option value="flat">Flat ₹</option>
                </select>
                <input type="number" className="field-input" placeholder="Value" value={couponForm.value} onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })} />
                <input type="number" className="field-input" placeholder="Min Order" value={couponForm.minOrder} onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })} />
                <button type="submit" className="btn-admin-orange"><Plus size={14} /> Save</button>
              </form>
              <div className="orders-grid">
                {data.coupons.map((c) => (
                  <div key={c.code} className="admin-order-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 16, color: 'var(--terracotta)' }}>{c.code}</strong>
                      <span className={c.active ? 'badge-soft-green' : 'badge-soft-red'}>{c.active ? 'Active' : 'Paused'}</span>
                    </div>
                    <div style={{ fontSize: 13 }}>{c.title} • Min ₹{c.minOrder} • Used {c.uses || 0}×</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-admin-outline" onClick={() => saveCoupon({ ...c, active: !c.active })}>
                        {c.active ? 'Pause' : 'Activate'}
                      </button>
                      <button className="btn-admin-red" onClick={() => deleteCoupon(c.code)}><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 11. WHATSAPP MESSAGES */}
          {section === 'whatsapp' && (
            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, marginBottom: 14 }}>WhatsApp Message Templates</h3>
              <div className="orders-grid">
                {data.waTemplates.map((tpl) => (
                  <div key={tpl.id} className="admin-order-card">
                    <strong>{tpl.title}</strong>
                    <textarea
                      className="field-textarea"
                      value={tpl.body}
                      onChange={(e) => updateWaTemplate(tpl.id, e.target.value)}
                    />
                    <a
                      className="btn-admin-green"
                      style={{ textDecoration: 'none', alignSelf: 'flex-start' }}
                      href={`https://wa.me/${data.brand.phone.replace(/\D/g, '')}?text=${encodeURIComponent(tpl.body)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle size={14} /> Preview on WhatsApp
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 12. SALES & EXPENSES REPORT */}
          {section === 'reports' && (
            <div className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>Sales &amp; Expenses Report</h3>
                  <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>7-day snapshot combining live demo orders &amp; expenses</p>
                </div>
                <button className="btn-admin-dark" onClick={handleExportCsv}>
                  <Download size={14} /> Export CSV
                </button>
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>
                <span style={{ color: 'var(--green)' }}>■ Sales (₹)</span>
                <span style={{ color: 'var(--terracotta)' }}>■ Expenses (₹)</span>
              </div>
              <div className="chart-bars">
                {chartData.map((d) => (
                  <div key={d.day} className="chart-col">
                    <div className="chart-pair">
                      <div className="bar-sales" style={{ height: `${Math.max(10, (d.sales / maxBar) * 100)}%` }} title={`Sales ₹${d.sales}`} />
                      <div className="bar-exp" style={{ height: `${Math.max(8, (d.exp / maxBar) * 100)}%` }} title={`Expenses ₹${d.exp}`} />
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)' }}>{d.day}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 13. STOREFRONT DESIGNS */}
          {section === 'design' && (
            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, marginBottom: 14 }}>Storefront Branding &amp; Designs</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
                Changes reflect immediately on the Customer Digital Menu!
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div className="field-group">
                  <label className="field-label">Cafe Brand Name</label>
                  <input className="field-input" value={data.brand.name} onChange={(e) => updateBrand({ name: e.target.value, logoLetter: (e.target.value || 'P')[0].toUpperCase() })} />
                </div>
                <div className="field-group">
                  <label className="field-label">Location Subtitle</label>
                  <input className="field-input" value={data.brand.subtitle} onChange={(e) => updateBrand({ subtitle: e.target.value })} />
                </div>
                <div className="field-group">
                  <label className="field-label">Phone Number</label>
                  <input className="field-input" value={data.brand.phone} onChange={(e) => updateBrand({ phone: e.target.value })} />
                </div>
                <div className="field-group">
                  <label className="field-label">UPI ID for Payments</label>
                  <input className="field-input" value={data.brand.upiId} onChange={(e) => updateBrand({ upiId: e.target.value })} />
                </div>
              </div>
              <div className="field-group">
                <label className="field-label">Top Announcement Bar Text</label>
                <textarea className="field-textarea" value={data.brand.announcement} onChange={(e) => updateBrand({ announcement: e.target.value })} />
              </div>
              <div className="field-group">
                <label className="field-label">Primary Accent Color</label>
                <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                  {['#d96523', '#c2410c', '#0f8a52', '#b45309', '#1d4ed8'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateBrand({ accentColor: hex })}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: hex,
                        border: data.brand.accentColor === hex ? '3px solid #1a1410' : '2px solid #fff',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                      }}
                      aria-label={`Select accent color ${hex}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 14. CMS, SECURITY & TEAM */}
          {section === 'cms' && (
            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, marginBottom: 14 }}>CMS, Security &amp; Backend Readiness</h3>
              <div
                style={{
                  background: '#fff8ec',
                  border: '1px solid #f2d59d',
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 16,
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--amber)', marginBottom: 6 }}>
                  <Database size={15} style={{ verticalAlign: 'middle' }} /> Storage Mode: Browser Cookies + LocalStorage (Ready for Backend Later)
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  All tables (<code>menu</code>, <code>combos</code>, <code>orders</code>, <code>reviews</code>, <code>expenses</code>, <code>customers</code>, <code>coupons</code>, <code>brand</code>) are cleanly abstracted inside <code>src/utils/storage.js</code> and <code>src/context/StoreContext.jsx</code>. When you are ready, you can connect <strong>Supabase</strong>, <strong>Firebase Firestore</strong>, or a <strong>Node.js + MongoDB/PostgreSQL API</strong> without changing any UI component!
                </p>
              </div>

              <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 800, marginBottom: 10 }}>Team Access</h4>
              <div className="table-scroll" style={{ marginBottom: 18 }}>
                <table className="admin-table">
                  <thead><tr><th>Name</th><th>Role</th><th>Email</th><th>Status</th></tr></thead>
                  <tbody>
                    {data.team.map((m) => (
                      <tr key={m.id}>
                        <td><strong>{m.name}</strong></td>
                        <td>{m.role}</td>
                        <td>{m.email}</td>
                        <td><span className="badge-soft-green">Active</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button className="btn-admin-red" onClick={resetDemoData}>
                <RotateCcw size={14} /> Reset All Demo Data to Defaults
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit Dish Modal */}
      {newDishOpen && (
        <div className="backdrop" onClick={() => setNewDishOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{dishForm.id ? 'Edit Dish' : 'Add New Dish'}</h3>
              <button className="modal-close-btn" onClick={() => setNewDishOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveDishSubmit}>
              <div className="field-group">
                <label className="field-label">Dish Name *</label>
                <input className="field-input" value={dishForm.name} onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="field-group">
                  <label className="field-label">Category</label>
                  <select className="field-select" value={dishForm.category} onChange={(e) => setDishForm({ ...dishForm, category: e.target.value })}>
                    {CATEGORIES.filter((c) => c !== 'All Menu').map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label">Base Price (₹)</label>
                  <input type="number" className="field-input" value={dishForm.price} onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })} />
                </div>
              </div>
              <div className="field-group">
                <label className="field-label">Description</label>
                <textarea className="field-textarea" value={dishForm.description} onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })} />
              </div>
              <div className="field-group">
                <label className="field-label">Image Asset Path</label>
                <select className="field-select" value={dishForm.image} onChange={(e) => setDishForm({ ...dishForm, image: e.target.value })}>
                  <option value="/images/cheese-corn-pizza.jpg">Cheese &amp; Corn Pizza</option>
                  <option value="/images/tandoori-paneer-pizza.jpg">Tandoori Paneer Pizza</option>
                  <option value="/images/hero-pizza.jpg">Margherita Pizza</option>
                  <option value="/images/white-sauce-pasta.jpg">White Sauce Pasta</option>
                  <option value="/images/pink-sauce-pasta.jpg">Pink Sauce Pasta</option>
                  <option value="/images/gourmet-burger.jpg">Gourmet Burger</option>
                  <option value="/images/grilled-sandwich.jpg">Grilled Sandwich</option>
                  <option value="/images/garlic-bread.jpg">Garlic Bread</option>
                  <option value="/images/loaded-fries.jpg">Loaded Fries</option>
                  <option value="/images/oreo-shake.jpg">Oreo Shake</option>
                  <option value="/images/berry-shake.jpg">Berry Shake</option>
                  <option value="/images/mint-mojito.jpg">Mint Mojito</option>
                </select>
              </div>
              <button type="submit" className="btn-block-primary">Save Dish</button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Order Items Modal */}
      {editingOrder && (
        <div className="backdrop" onClick={() => setEditingOrder(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title" style={{ fontSize: 22 }}>Edit Order #{editingOrder.id}</h3>
              <button className="modal-close-btn" onClick={() => setEditingOrder(null)}><X size={18} /></button>
            </div>
            {editingOrder.items.map((it, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ flex: 1, fontSize: 13 }}><strong>{it.name}</strong><div style={{ color: 'var(--text-muted)' }}>₹{it.price} each</div></div>
                <input
                  type="number"
                  min={1}
                  className="field-input"
                  style={{ width: 64, padding: '6px 8px' }}
                  value={it.qty}
                  onChange={(e) => {
                    const qty = Math.max(1, Number(e.target.value) || 1);
                    const items = editingOrder.items.map((x, i) => (i === idx ? { ...x, qty } : x));
                    const subtotal = items.reduce((s, x) => s + x.price * x.qty, 0);
                    setEditingOrder({
                      ...editingOrder,
                      items,
                      subtotal,
                      total: Math.max(0, subtotal - (editingOrder.discount || 0) + (editingOrder.deliveryFee || 0)),
                    });
                  }}
                />
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16, margin: '14px 0' }}>
              <span>Updated Total</span>
              <span style={{ color: 'var(--terracotta)' }}>₹{editingOrder.total}</span>
            </div>
            <button
              className="btn-block-primary"
              onClick={() => {
                updateOrder(editingOrder.id, editingOrder);
                addToast(`Order ${editingOrder.id} updated`, 'success');
                setEditingOrder(null);
              }}
            >
              Save Modified Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
