// Daily WhatsApp reminder: ek bande ko ek din me (subah ka) reminder EK hi
// baar bane -- chahe pass kitni baar chale, chahe admin ka button (force) dabe.
// (20 Aug 2026: Ashish ko 4 baar, Nishant ko 6 baar gaya tha.)
// Chalao: npm test   -- asli DB ya WhatsApp ko haath nahi lagta.
process.env.RAABTA_TEST = '1';
const test = require('node:test');
const assert = require('node:assert');
const { _test } = require('../server');

// Chhota sa nakli DB -- server ke db jaisa hi rasta (findAll/insert/...)
function fakeDB(tables) {
  let seq = 1000;
  const t = tables;
  const all = n => (t[n] = t[n] || []);
  const match = (row, f) => Object.keys(f).every(k => String(row[k] || '').trim() === String(f[k] || '').trim());
  return {
    rows: all,
    async findAll(n) { return all(n); },
    async findWhere(n, f) { return all(n).filter(r => match(r, f)); },
    async findOne(n, f) { return all(n).find(r => match(r, f)) || null; },
    async insert(n, data) { const row = { ...data, id: String(++seq) }; all(n).push(row); return row; },
    async update(n, id, data) { const r = all(n).find(x => x.id === String(id)); if (r) Object.assign(r, data); return r; },
    async delete(n, id) { t[n] = all(n).filter(x => x.id !== String(id)); },
    async getHeaders() { return []; }
  };
}

function setup(t) {
  // Mangalwar 1 Dec 2026, subah 10:00 IST (office hours ke andar, Monday nahi)
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 1, 4, 30) });
  const { WA } = _test;
  WA.enabled = true;
  WA.url = '';            // drain kuch nahi bhejta -- koi network call nahi
  WA.apiKey = '';
  WA.reminderTimes = [{ h: 9, m: 0 }];
  WA.reminderExcludePhones = ['919999298678'];
  WA.reminderMutePhones = ['917048462595'];
  const today = '2026-12-01';
  const db = fakeDB({
    Users: [
      { id: '1', name: 'Ashish', phone: '9876500001' },
      { id: '2', name: 'Nishant', phone: '+91 98765 00002' },
      { id: '3', name: 'Muted', phone: '7048462595' },
      { id: '4', name: 'No Phone', phone: '' }
    ],
    Delegation_Tasks: [
      { id: '11', assigned_to: '1', status: 'pending', due_date: today, description: 'A' },
      { id: '12', assigned_to: '2', status: 'pending', due_date: today, description: 'B' },
      { id: '13', assigned_to: '3', status: 'pending', due_date: today, description: 'C' },
      { id: '14', assigned_to: '4', status: 'pending', due_date: today, description: 'D' },
      { id: '15', assigned_to: '1', status: 'completed', due_date: today, description: 'done' }
    ],
    Checklist_Tasks: [
      { id: '21', assigned_to: '2', status: 'pending', due_date: today, description: 'E' }
    ],
    App_State: [],
    WA_Outbox: []
  });
  _test.setDB(db);
  return db;
}

const reminders = db => db.rows('WA_Outbox').filter(r => r.kind === 'daily-reminder');

test('ek slot ka pass do baar chale to bhi har bande ko ek hi reminder', async (t) => {
  const db = setup(t);
  const first = await _test.runWhatsAppReminders('900', false);
  assert.strictEqual(first.queued, 2, JSON.stringify(first));
  const second = await _test.runWhatsAppReminders('900', false);
  assert.ok(second.skipped, 'doosra pass rukna chahiye tha: ' + JSON.stringify(second));
  const phones = reminders(db).map(r => r.phone).sort();
  assert.deepStrictEqual(phones, ['919876500001', '919876500002']);
});

test('admin ka button (force) dabane par bhi dobara reminder nahi banta', async (t) => {
  const db = setup(t);
  await _test.runWhatsAppReminders('900', false);
  const forced = await _test.runWhatsAppReminders(null, true);
  assert.strictEqual(forced.queued, 0, JSON.stringify(forced));
  assert.strictEqual(reminders(db).length, 2);
});

test('mute aur sender wale number skip hote hain', async (t) => {
  setup(t);
  const skip = _test.reminderSkipPhones();
  assert.ok(skip.has('917048462595'));
  assert.ok(skip.has('919999298678'));
  assert.ok(!skip.has('919876500001'));
});
