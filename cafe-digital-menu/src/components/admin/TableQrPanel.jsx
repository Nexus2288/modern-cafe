import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ExternalLink, Printer } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function TableQrPanel({ onSimulateScan }) {
  const { data } = useStore();
  const [qrMap, setQrMap] = useState({});

  useEffect(() => {
    let active = true;
    const base = `${window.location.origin}${window.location.pathname}`;
    Promise.all(
      data.tables.map(async (t) => {
        const url = `${base}?table=${encodeURIComponent(t.name)}`;
        const img = await QRCode.toDataURL(url, { width: 170, margin: 1 });
        return [t.id, img];
      })
    ).then((entries) => {
      if (active) setQrMap(Object.fromEntries(entries));
    });
    return () => {
      active = false;
    };
  }, [data.tables]);

  return (
    <div className="admin-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>
            Table QR Codes ({data.tables.length})
          </h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
            Print and place on each cafe table. Guests scan to auto-fill their table number in the Order Bag!
          </p>
        </div>
        <button className="btn-admin-dark no-print" onClick={() => window.print()}>
          <Printer size={14} /> Print All QRs
        </button>
      </div>

      <div className="qr-grid">
        {data.tables.map((t) => (
          <div key={t.id} className="qr-card">
            <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--espresso)' }}>
              {t.name}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {t.zone} • {t.seats} seats
            </div>
            <div className="qr-frame">
              {qrMap[t.id] ? (
                <img src={qrMap[t.id]} alt={`QR code for ${t.name}`} style={{ width: 136, height: 136 }} />
              ) : (
                <div style={{ width: 136, height: 136, display: 'grid', placeItems: 'center', fontSize: 12 }}>
                  Generating…
                </div>
              )}
            </div>
            <button
              className="btn-admin-outline no-print"
              style={{ width: '100%' }}
              onClick={() => onSimulateScan(t.name)}
            >
              <ExternalLink size={13} /> Simulate Scan
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
