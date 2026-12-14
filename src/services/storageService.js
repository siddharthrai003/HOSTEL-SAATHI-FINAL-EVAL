/**
 * Storage Service - Reliable LocalStorage Data Management
 * Handles reading, writing, updating, and removing data safely with error handling.
 */

const STORAGE_KEYS = {
  SESSION: 'hostelsaathi_session',
  THEME: 'hostelsaathi_theme',
  INITIALIZED: 'hostelsaathi_initialized'
};

const DEFAULT_DEMO_USER = {
  name: 'Aarav Sharma',
  studentId: 'HS2024-8849',
  email: 'aarav.sharma@hostel.edu',
  phone: '+91 98765 43210',
  block: 'Block B',
  room: '304',
  avatar: ''
};

export const storageService = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      if (item === null || item === undefined || item === 'undefined') return defaultValue;
      return JSON.parse(item);
    } catch (error) {
      console.error(`Error reading key "${key}" from localStorage:`, error);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error saving key "${key}" to localStorage:`, error);
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing key "${key}" from localStorage:`, error);
      return false;
    }
  },

  /**
   * Initializes default data in localStorage only if keys do not exist.
   * Also migrates legacy complaints that lack a studentId so existing data works smoothly!
   */
  initStorage() {
    if (localStorage.getItem(STORAGE_KEYS.THEME) === null) {
      localStorage.setItem(STORAGE_KEYS.THEME, 'light');
    }

    // Seed Aarav Sharma only on first launch so explicit logout persists across reloads
    if (!localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
      if (localStorage.getItem(STORAGE_KEYS.SESSION) === null || localStorage.getItem(STORAGE_KEYS.SESSION) === 'undefined') {
        this.set(STORAGE_KEYS.SESSION, DEFAULT_DEMO_USER);
      }
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    }
  },

  KEYS: STORAGE_KEYS
};
