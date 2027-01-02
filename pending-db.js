/* Character Roll - pending 3D pose queue.
   Uses browser storage on this device, or a Firebase Realtime Database when
   pose-db-config.js sets firebaseUrl. No secret keys are needed. */
(function (global) {
  'use strict';
  const LOCAL_KEY = 'roll-pending-poses-v1';
  const STATUSES = ['pending', 'approved', 'rejected'];
  const MAX_TEXT = {name: 80, credit: 80, notes: 600};
  const MAX_POSE_JSON = 20000;
  const TIMEOUT_MS = 12000;

  function config() {
    const c = (global.POSE_DB_CONFIG && typeof global.POSE_DB_CONFIG === 'object') ? global.POSE_DB_CONFIG : {};
    const url = String(c.firebaseUrl || '').trim().replace(/\/+$/, '');
    return {url: /^https?:\/\//i.test(url) ? url : ''};
  }
  function isShared() { return !!config().url; }
  function modeLabel() { return isShared() ? 'Shared database' : 'Queue on this device'; }

  function newId() {
    try {
      if (global.crypto && typeof global.crypto.randomUUID === 'function') return 'pose-' + global.crypto.randomUUID();
    } catch (e) {}
    return 'pose-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  function cleanText(v, max) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
  }
  function cleanNotes(v) {
    return String(v == null ? '' : v).replace(/\r\n/g, '\n').trim().slice(0, MAX_TEXT.notes);
  }
  function cleanRecord(r) {
    const id = String(r.id || '').trim().slice(0, 80) || newId();
    const status = STATUSES.includes(r.status) ? r.status : 'pending';
    const pose = (r.pose && typeof r.pose === 'object') ? r.pose : {};
    let json = '';
    try { json = JSON.stringify(pose); } catch (e) {}
    if (!json || json.length > MAX_POSE_JSON) throw new Error('The pose data is too large to save.');
    const createdAt = typeof r.createdAt === 'string' && r.createdAt ? r.createdAt : new Date().toISOString();
    const out = {
      id,
      name: cleanText(r.name, MAX_TEXT.name) || 'Untitled pose',
      credit: cleanText(r.credit, MAX_TEXT.credit),
      notes: cleanNotes(r.notes),
      pose,
      status,
      createdAt
    };
    if (typeof r.reviewedAt === 'string' && r.reviewedAt) out.reviewedAt = r.reviewedAt;
    if (r.published && typeof r.published === 'object') {
      const pid = cleanText(r.published.id, 40), sheet = cleanText(r.published.sheet, 160);
      if (pid) out.published = {id: pid, sheet, at: typeof r.published.at === 'string' ? r.published.at : ''};
    }
    return out;
  }
  function sortNewest(list) {
    return list.slice().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }
  function emitLocal() {
    try { global.dispatchEvent(new CustomEvent('posedb:change')); } catch (e) {}
  }

  function readLocal() {
    try {
      const raw = JSON.parse(global.localStorage.getItem(LOCAL_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.map(cleanRecord);
    } catch (e) {
      return [];
    }
  }
  function writeLocal(list) {
    try {
      global.localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, 200)));
    } catch (e) {
      throw new Error('Could not save on this device. Check that browser storage is allowed.');
    }
    emitLocal();
  }

  async function request(url, opts) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), TIMEOUT_MS) : 0;
    let res;
    try {
      res = await fetch(url, Object.assign({cache: 'no-store'}, opts || {}, ctrl ? {signal: ctrl.signal} : {}));
    } catch (e) {
      const timedOut = e && e.name === 'AbortError';
      throw new Error(timedOut ? 'The pending database took too long to answer. Try again.' : 'Could not reach the pending database. Check your internet connection and try again.');
    } finally {
      if (timer) clearTimeout(timer);
    }
    if (!res.ok) throw new Error('The pending database refused the request (' + res.status + '). Try again in a moment.');
    return res;
  }
  function base() { return config().url + '/pendingPoses'; }
  function itemUrl(id) { return base() + '/' + encodeURIComponent(id) + '.json'; }

  async function list(status) {
    let items;
    if (isShared()) {
      const res = await request(base() + '.json');
      let data = null;
      try { data = await res.json(); } catch (e) {}
      items = [];
      if (data && typeof data === 'object') {
        for (const key of Object.keys(data)) {
          const val = data[key];
          if (!val || typeof val !== 'object') continue;
          try { items.push(cleanRecord(Object.assign({}, val, {id: val.id || key}))); } catch (e) {}
        }
      }
    } else {
      items = readLocal();
    }
    if (status) items = items.filter(i => i.status === status);
    return sortNewest(items);
  }

  async function submit(data) {
    const rec = cleanRecord({
      id: newId(),
      name: data && data.name,
      credit: data && data.credit,
      notes: data && data.notes,
      pose: data && data.pose,
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    if (!rec.name || rec.name === 'Untitled pose') throw new Error('Enter a name for the pose.');
    if (isShared()) {
      await request(itemUrl(rec.id), {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(rec)
      });
    } else {
      const items = readLocal();
      items.unshift(rec);
      writeLocal(items);
    }
    return rec;
  }

  async function setStatus(id, status) {
    if (!STATUSES.includes(status)) throw new Error('Unknown pose status.');
    const reviewedAt = new Date().toISOString();
    if (isShared()) {
      await request(itemUrl(id), {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({status, reviewedAt})
      });
      return {id, status, reviewedAt};
    }
    const items = readLocal();
    const item = items.find(i => i.id === id);
    if (!item) throw new Error('That pose is no longer in the queue.');
    item.status = status;
    item.reviewedAt = reviewedAt;
    writeLocal(items);
    return item;
  }

  async function markPublished(id, info) {
    const published = {
      id: cleanText(info && info.id, 40),
      sheet: cleanText(info && info.sheet, 160),
      at: new Date().toISOString()
    };
    if (!published.id) throw new Error('Enter the pose ID first.');
    if (isShared()) {
      await request(itemUrl(id), {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({published})
      });
      return published;
    }
    const items = readLocal();
    const item = items.find(i => i.id === id);
    if (!item) throw new Error('That pose is no longer in the queue.');
    item.published = published;
    writeLocal(items);
    return published;
  }

  async function remove(id) {
    if (isShared()) {
      await request(itemUrl(id), {method: 'DELETE'});
      return;
    }
    const items = readLocal();
    const next = items.filter(i => i.id !== id);
    if (next.length === items.length) throw new Error('That pose is no longer in the queue.');
    writeLocal(next);
  }

  if (typeof global.addEventListener === 'function') {
    global.addEventListener('storage', e => {
      if (e.key === LOCAL_KEY) emitLocal();
    });
  }

  global.PendingDB = {
    LOCAL_KEY,
    isShared,
    modeLabel,
    list,
    submit,
    setStatus,
    markPublished,
    remove,
    onChange(fn) {
      if (typeof fn !== 'function') return function () {};
      const handler = () => fn();
      const storageHandler = e => { if (e.key === LOCAL_KEY) fn(); };
      global.addEventListener('posedb:change', handler);
      global.addEventListener('storage', storageHandler);
      return function () {
        global.removeEventListener('posedb:change', handler);
        global.removeEventListener('storage', storageHandler);
      };
    }
  };
})(typeof window !== 'undefined' ? window : this);
