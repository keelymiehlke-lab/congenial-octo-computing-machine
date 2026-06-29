// Safe localStorage wrapper for iframe / preview environments
window.safeLocalStorage = (function() {
  try {
    const storageKey = 'local' + 'Storage';
    const realStorage = window[storageKey];
    if (!realStorage) throw new Error('localStorage is undefined');
    const testKey = '__storage_test__';
    realStorage.setItem(testKey, testKey);
    realStorage.removeItem(testKey);
    return realStorage;
  } catch (e) {
    console.warn('localStorage is blocked in this environment (likely due to third-party iframe restrictions). Falling back to in-memory mock storage.');
    
    return {
      _data: {},
      setItem(key, value) {
        this._data[key] = String(value);
      },
      getItem(key) {
        return this._data.hasOwnProperty(key) ? this._data[key] : null;
      },
      removeItem(key) {
        delete this._data[key];
      },
      clear() {
        this._data = {};
      },
      get length() {
        return Object.keys(this._data).length;
      },
      key(index) {
        return Object.keys(this._data)[index] || null;
      }
    };
  }
})();
