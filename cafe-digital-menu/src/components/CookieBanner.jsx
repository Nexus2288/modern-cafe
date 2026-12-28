import { useState } from 'react';
import { Cookie, X, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { listAppCookies } from '../utils/storage';

export default function CookieBanner({ forceOpenPrefs, onClosePrefs }) {
  const { cookieConsent, saveCookieConsent } = useStore();
  const [showPrefs, setShowPrefs] = useState(false);
  const [personalization, setPersonalization] = useState(
    cookieConsent?.personalization ?? true
  );
  const [analytics, setAnalytics] = useState(cookieConsent?.analytics ?? true);

  const prefsOpen = showPrefs || forceOpenPrefs;

  const closePrefs = () => {
    setShowPrefs(false);
    if (onClosePrefs) onClosePrefs();
  };

  const activeCookies = listAppCookies();

  return (
    <>
      {!cookieConsent && !prefsOpen && (
        <div className="cookie-banner" role="dialog" aria-label="Cookie preferences">
          <div className="cookie-banner-row">
            <div className="cookie-icon-badge">
              <Cookie size={19} />
            </div>
            <div>
              <h4>Cookies &amp; Smart Table Memory</h4>
              <p>
                We use essential cookies to keep your order bag, remember your
                table number, auto-fill your name &amp; phone on repeat orders,
                and apply promo codes like <strong>FIRST01</strong>.
              </p>
            </div>
          </div>
          <div className="cookie-actions">
            <button
              id="cookie-manage-btn"
              className="cookie-btn-ghost"
              onClick={() => setShowPrefs(true)}
            >
              Manage
            </button>
            <button
              id="cookie-essential-btn"
              className="cookie-btn-ghost"
              onClick={() =>
                saveCookieConsent({ personalization: false, analytics: false })
              }
            >
              Essential Only
            </button>
            <button
              id="cookie-accept-btn"
              className="cookie-btn-accept"
              onClick={() =>
                saveCookieConsent({ personalization: true, analytics: true })
              }
            >
              Accept All
            </button>
          </div>
        </div>
      )}

      {prefsOpen && (
        <div className="backdrop" onClick={closePrefs}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Cookie Preferences</h3>
              <button
                className="modal-close-btn"
                onClick={closePrefs}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="cookie-toggle-row">
              <div>
                <div style={{ fontWeight: 800, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ShieldCheck size={15} color="#0f8a52" /> Strictly Necessary
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Keeps your Order Bag, scanned QR table &amp; coupon session active.
                </div>
              </div>
              <button className="switch-btn on" disabled aria-label="Always active" />
            </div>

            <div className="cookie-toggle-row">
              <div>
                <div style={{ fontWeight: 800, fontSize: 13.5 }}>
                  Personalization &amp; Auto-Fill
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Remembers your Name, Mobile &amp; last Dine-In table for 30 days.
                </div>
              </div>
              <button
                type="button"
                className={`switch-btn ${personalization ? 'on' : ''}`}
                onClick={() => setPersonalization((v) => !v)}
                aria-label="Toggle personalization cookies"
              />
            </div>

            <div className="cookie-toggle-row">
              <div>
                <div style={{ fontWeight: 800, fontSize: 13.5 }}>
                  Offers &amp; Analytics (Demo)
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Tracks popular dishes locally so offers feel tailored to your visit.
                </div>
              </div>
              <button
                type="button"
                className={`switch-btn ${analytics ? 'on' : ''}`}
                onClick={() => setAnalytics((v) => !v)}
                aria-label="Toggle analytics cookies"
              />
            </div>

            <div
              style={{
                background: 'var(--surface-soft)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: '10px 12px',
                marginBottom: 14,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>
                Active Browser Cookies ({activeCookies.length})
              </div>
              {activeCookies.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 90, overflowY: 'auto' }}>
                  {activeCookies.map((c) => (
                    <div
                      key={c.name}
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 10.5,
                        color: 'var(--espresso)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      <strong>{c.name}</strong>={c.value}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                  No custom cookies saved yet.
                </div>
              )}
            </div>

            <button
              className="btn-block-primary"
              onClick={() => {
                saveCookieConsent({ personalization, analytics });
                closePrefs();
              }}
            >
              Save Cookie Preferences
            </button>
          </div>
        </div>
      )}
    </>
  );
}
