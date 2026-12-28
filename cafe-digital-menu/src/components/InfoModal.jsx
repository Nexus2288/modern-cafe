import { X, Smartphone, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function InfoModal({ topic, onClose }) {
  const { data } = useStore();
  if (!topic) return null;

  const contentMap = {
    install: {
      title: `Install ${data.brand.name} App`,
      body: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, background: 'var(--terracotta-soft)', borderRadius: 14, color: 'var(--terracotta-dark)', fontWeight: 700 }}>
            <Smartphone size={20} /> Add our digital menu to your home screen for 1-tap ordering!
          </div>
          <p><strong>On Android (Chrome):</strong> Tap the 3-dot menu (⋮) in the top right → select <em>&ldquo;Install app&rdquo;</em> or <em>&ldquo;Add to Home screen&rdquo;</em>.</p>
          <p><strong>On iPhone (Safari):</strong> Tap the Share button → scroll down and tap <em>&ldquo;Add to Home Screen&rdquo;</em>.</p>
          <p><strong>Benefits:</strong> Faster menu load, saved order bag, instant table QR access &amp; live order tracking.</p>
        </div>
      ),
    },
    about: {
      title: `About ${data.brand.name}`,
      body: (
        <div style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p>{data.brand.description}</p>
          <p>Every pizza dough is hand-stretched fresh daily, baked with 100% real mozzarella, and prepared in a strictly vegetarian kitchen.</p>
          <p><strong>Visit us:</strong> {data.brand.address}<br /><strong>Timings:</strong> {data.brand.hours}</p>
        </div>
      ),
    },
    fssai: {
      title: 'FSSAI & Hygiene Standards',
      body: (
        <div style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--green-dark)', fontWeight: 700 }}>
            <ShieldCheck size={18} /> {data.brand.fssaiLine}
          </div>
          <p><CheckCircle2 size={14} style={{ verticalAlign: 'middle' }} /> Separate pure-veg prep stations &amp; sanitized stainless steel counters.</p>
          <p><CheckCircle2 size={14} style={{ verticalAlign: 'middle' }} /> Daily temperature logs for dairy, mozzarella &amp; fresh paneer.</p>
          <p><CheckCircle2 size={14} style={{ verticalAlign: 'middle' }} /> Tamper-evident kraft delivery packaging for all takeaway &amp; delivery orders.</p>
        </div>
      ),
    },
    bulk: {
      title: 'Birthday & Bulk Orders',
      body: (
        <div style={{ fontSize: 13.5, lineHeight: 1.65, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p>Planning a birthday party, school event, kitty party or office lunch? We offer custom combo pricing for 10+ guests!</p>
          <p>Call or WhatsApp us at <strong style={{ color: 'var(--espresso)' }}>{data.brand.phone}</strong> or email <strong>{data.brand.email}</strong> at least 4 hours prior.</p>
        </div>
      ),
    },
    terms: {
      title: 'Terms & Conditions',
      body: <p style={{ fontSize: 13.5, lineHeight: 1.65, color: 'var(--text-muted)' }}>Prices shown on the digital menu are subject to applicable taxes (when GST is enabled). Tuesday BOGO applies to dine-in &amp; direct menu orders on Medium &amp; Large pizzas only.</p>,
    },
    privacy: {
      title: 'Privacy & Data Policy',
      body: <p style={{ fontSize: 13.5, lineHeight: 1.65, color: 'var(--text-muted)' }}>In this frontend demo version, all data (order bag, profile auto-fill, reviews, menu changes &amp; orders) is stored exclusively inside your browser cookies and localStorage. Nothing is transmitted to an external server until a backend database is connected.</p>,
    },
    refund: {
      title: 'Refund & Cancellation',
      body: <p style={{ fontSize: 13.5, lineHeight: 1.65, color: 'var(--text-muted)' }}>Orders can be cancelled before the kitchen marks them as &ldquo;Preparing&rdquo;. UPI refunds (if applicable) are processed to the original source account within 3–5 business days.</p>,
    },
    delivery: {
      title: 'Delivery & Packaging Info',
      body: <p style={{ fontSize: 13.5, lineHeight: 1.65, color: 'var(--text-muted)' }}>Home delivery charge is ₹{data.brand.deliveryFee} on orders below ₹{data.brand.freeDeliveryAbove} and FREE above ₹{data.brand.freeDeliveryAbove}. Typical delivery time is 25–35 minutes depending on distance.</p>,
    },
  };

  const info = contentMap[topic];
  if (!info) return null;

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title" style={{ fontSize: 23 }}>{info.title}</h3>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {info.body}
        <button className="btn-block-primary" style={{ marginTop: 18 }} onClick={onClose}>
          Got It
        </button>
      </div>
    </div>
  );
}
