"use strict";

const KSDatabase = (() => {
  function set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function get(key, fallback = null) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  }

  function remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {}
  }

  return { set, get, remove };
})();
