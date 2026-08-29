// Stands in for the window.storage API this app was originally built against
// (Claude's artifact storage), backed by the browser's localStorage instead.
// Same shape: get/set/delete/list, each returning a Promise.
//
// Note: localStorage is per-browser, per-device. Data won't follow you across
// devices or browsers. If you want that, swap this out for a real backend
// (e.g. Supabase, Firebase) and keep the same method signatures.

function nsKey(key, shared) {
  return `moneyledger:${shared ? "shared" : "personal"}:${key}`;
}

function install() {
  window.storage = {
    async get(key, shared = false) {
      const raw = localStorage.getItem(nsKey(key, shared));
      if (raw === null) return null;
      return { key, value: raw, shared: !!shared };
    },
    async set(key, value, shared = false) {
      localStorage.setItem(nsKey(key, shared), value);
      return { key, value, shared: !!shared };
    },
    async delete(key, shared = false) {
      const existed = localStorage.getItem(nsKey(key, shared)) !== null;
      localStorage.removeItem(nsKey(key, shared));
      return { key, deleted: existed, shared: !!shared };
    },
    async list(prefix = "", shared = false) {
      const full = nsKey(prefix, shared);
      const stripLen = nsKey("", shared).length;
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(full)) keys.push(k.slice(stripLen));
      }
      return { keys, prefix, shared: !!shared };
    },
  };
}

install();
