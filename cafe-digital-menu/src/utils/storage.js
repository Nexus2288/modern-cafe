/**
 * Storage & Cookie Persistence Layer
 * ------------------------------------------------------------
 * Currently stores state in browser cookies + localStorage so
 * the frontend works seamlessly without a backend server.
 *
 * When connecting a real backend later (Supabase / Firebase /
 * Node + MongoDB / PostgreSQL), swap the load/save functions
 * below with API requests while keeping the same method names.
 */

export const STORAGE_KEYS = {
  STATE: 'pizzabi_demo_state_v1',
  CART: 'pizzabi_cart',
  CUSTOMER: 'pizzabi_customer',
  PROMO: 'pizzabi_promo',
  COOKIE_CONSENT: 'pizzabi_cookie_consent',
  LAST_TABLE: 'pizzabi_table',
};

export function setCookie(name, value, days = 30) {
  try {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    const encoded = encodeURIComponent(
      typeof value === 'string' ? value : JSON.stringify(value)
    );
    document.cookie = `${name}=${encoded}; expires=${expires}; path=/; SameSite=Lax`;
  } catch {
    // Ignore cookie errors in restricted contexts
  }
}

export function getCookie(name) {
  try {
    const match = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${name}=`));
    if (!match) return null;
    const raw = decodeURIComponent(match.split('=').slice(1).join('='));
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  } catch {
    return null;
  }
}

export function deleteCookie(name) {
  try {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
  } catch {
    // Ignore
  }
}

export function listAppCookies() {
  try {
    if (!document.cookie) return [];
    return document.cookie.split('; ').map((pair) => {
      const [key, ...rest] = pair.split('=');
      return {
        name: key,
        value: decodeURIComponent(rest.join('=')),
      };
    });
  } catch {
    return [];
  }
}

export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}
