const Storage = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  getAll(key) {
    return this.get(key) || [];
  },
  findById(key, id) {
    return this.getAll(key).find(item => item.id === id) || null;
  },
  save(key, item) {
    const items = this.getAll(key);
    const idx = items.findIndex(i => i.id === item.id);
    if (idx >= 0) items[idx] = item; else items.push(item);
    this.set(key, items);
    return item;
  },
  delete(key, id) {
    this.set(key, this.getAll(key).filter(i => i.id !== id));
  },
  filter(key, predicate) {
    return this.getAll(key).filter(predicate);
  }
};
