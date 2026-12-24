import { readXlsx, writeXlsx, serial } from './xlsx.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), inr = n => '₹' + (+n || 0).toLocaleString('en-IN');
const params = new URLSearchParams(location.search), KEY = 'sys-app-v1', view = $('#view'), sheet = $('#sheet');
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), today = () => iso(new Date()), addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), nice = s => new Date(s + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const clock = s => { const [a, b] = String(s).split(':').map(Number); return `${a % 12 || 12}:${String(b).padStart(2, '0')} ${a < 12 ? 'am' : 'pm'}`; }, nowT = () => new Date().toTimeString().slice(0, 5);
const STEPS = [['waiting', 'Waiting', 'In the queue'], ['washing', 'Washing', 'Foam and water'], ['interior', 'Interior', 'Vacuum and wipe-down'], ['checking', 'Checking', 'Going through the checklist'], ['ready', 'Ready', 'Come and collect it']];
const CHECKS = ['Glass has no streaks', 'Wheels and tyres clean', 'Seats and mats vacuumed', 'Doors and boot wiped', 'No new marks on the body', 'Customer’s things are in place'];
const SIZE = { hatch: 'Hatchback', sedan: 'Sedan', suv: 'SUV', bike: 'Bike' }, stepOf = s => STEPS.findIndex(x => x[0] === s);

/* ---------- data: starts from the Excel file, then lives in this browser ---------- */
let db;
async function load(buf) {
  const x = await readXlsx(buf ?? await (await fetch('data/sys-data.xlsx')).arrayBuffer());
  for (const k of ['Services', 'Customers', 'Jobs']) if (!x[k]) throw new Error(`The sheet “${k}” is missing.`);
  const set = Object.fromEntries((x.Settings || []).map(r => [r.key, r.value])), jobs = x.Jobs.map(j => ({ ...j, date: serial(j.date), time: typeof j.time === 'number' ? new Date(Math.round(j.time * 864e5)).toISOString().slice(11, 16) : j.time, marks: String(j.marks || ''), paid: +j.paid || 0, checks: +j.checks || 0 }));
  if (!buf && set.data_date) { const k = days(serial(set.data_date), today()); jobs.forEach(j => { j.date = addDays(j.date, k); }); } // keep the demo fresh
  return { services: x.Services, customers: x.Customers, jobs, settings: { owner_pin: String(set.owner_pin || '1234'), wash_card: +set.wash_card || 5 }, day: today() };
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };
const stored = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { db = JSON.parse(e.newValue); if (!sheet.open) render(); } }); // the owner's screen updates the customer's
const cust = id => db.customers.find(c => c.id === id) || {}, svc = id => db.services.find(s => s.id === id) || { name: id }, names = j => String(j.services).split('+').filter(Boolean).map(i => svc(i).name).join(', ');
const priceOf = (ids, size) => ids.reduce((a, i) => a + (+svc(i)[size] || 0), 0), due = j => j.status === 'booked' ? 0 : Math.max(0, j.price - j.paid), duesOf = id => db.jobs.filter(j => j.customer === id).reduce((a, j) => a + due(j), 0);
const last = id => db.jobs.filter(j => j.customer === id && j.status !== 'booked').map(j => j.date).sort().pop(), nextId = (p, l) => p + (Math.max(0, ...l.map(x => +String(x.id).slice(1) || 0)) + 1);
const share = text => window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); };

/* ---------- drawing pieces ---------- */
const I = { home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', people: 'M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9c0-4 2.5-6 6-6s6 2 6 6M16 11a3 3 0 1 0-1-5.8M17 14c3 .3 5 2.3 5 6', money: 'M3 7h18v11H3zM12 15a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6 10v5M18 10v5', file: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7', plus: 'M12 5v14M5 12h14', cal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', back: 'm14 6-6 6 6 6', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', out: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2' };
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const plate = p => `<span class="plate">${h(p)}</span>`;
const ring = j => { const k = j.status === 'done' ? 5 : stepOf(j.status) + 1; return `<svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle class="v" cx="22" cy="22" r="18" pathLength="5" stroke-dasharray="${k} 5"/><text x="22" y="27">${k}/5</text></svg>`; };
const diagram = (marks, edit) => `<div class="body ${edit ? 'edit' : ''}" ${edit ? 'data-marks' : ''}><svg viewBox="0 0 200 100" aria-hidden="true"><path class="o" d="M14 34c2-14 12-20 28-21l98-2c26 0 42 8 46 26 2 9 2 17 0 26-4 18-20 26-46 26l-98-2C26 86 16 80 14 66c-2-10-2-22 0-32Z"/><path d="M62 21c-7 18-7 40 0 58l-16 6c-9-22-9-48 0-70ZM140 20c9 18 9 42 0 60l16 6c11-22 11-50 0-72ZM68 18l66-2-3 8H71ZM68 82l66 2-3-8H71ZM72 28h58c5 14 5 30 0 44H72c-5-14-5-30 0-44Z"/><path d="M17 30l10-7M17 70l10 7M186 34l-8-9M186 66l-8 9"/></svg>${String(marks).split(';').filter(Boolean).map(m => { const [x, y] = m.split(':').map(Number); return `<i style="left:${x}%;top:${y}%"></i>`; }).join('')}</div>`;
const bar = (tabs, cur) => `<nav class="tabs glass" aria-label="App">${tabs.map(([k, l, i]) => `<button type="button" data-go="${k}" ${k === cur ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span></button>`).join('')}</nav>`;

/* ---------- screens ---------- */
let who = null, tab = 'today', me = null, find = '', filter = 'all';
const S = {};
S.login = () => `<section class="login"><a class="back" href="./">${ic('back')} Website</a><div class="logo"><b>SYS</b><span>Foam Car Wash</span></div>
  <div class="glass card"><div class="seg" role="tablist"><button type="button" role="tab" data-role="customer" aria-selected="${S.role !== 'owner'}">Customer</button><button type="button" role="tab" data-role="owner" aria-selected="${S.role === 'owner'}">Shop owner</button></div>
  ${S.role === 'owner' ? `<form data-form="owner"><label>PIN<input name="pin" inputmode="numeric" type="password" autocomplete="off" maxlength="8" required placeholder="4 digits"></label><p class="err" role="alert"></p><button class="btn">Log in</button><p class="tip">Demo PIN: <b>1234</b></p></form>`
    : `<form data-form="customer"><label>Vehicle number<input name="plate" autocapitalize="characters" autocomplete="off" required placeholder="TS 00 AA 0001"></label><p class="err" role="alert"></p><button class="btn">Track my car</button><p class="tip">To try it, use <b>TS 00 AA 0001</b></p></form>`}</div>
  <p class="fine">Demo with made-up customers. Changes stay in this browser only.</p></section>`;
const head = (t, s, extra = '') => `<div class="head"><div><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div>${extra}</div>`;
const jobRow = j => { const c = cust(j.customer), st = STEPS[stepOf(j.status)]; return `<button type="button" class="row glass ${j.status}" data-job="${h(j.id)}">${j.status === 'booked' ? `<span class="when">${j.date > today() ? nice(j.date).replace(/,.*/, '') + '<br>' : ''}${clock(j.time)}</span>` : ring(j)}<span class="mid">${plate(c.plate)}<b>${h(c.vehicle)}</b><small>${h(names(j))}</small></span><span class="end"><b>${inr(j.price)}</b><small>${j.status === 'booked' ? 'Booked' : j.status === 'done' ? (due(j) ? `${inr(due(j))} due` : 'Paid') : st[1]}</small></span></button>`; };
const soon = l => l.filter(j => j.status === 'booked').sort((a, b) => a.date + a.time < b.date + b.time ? -1 : 1);
S.today = () => {
  const t = db.jobs.filter(j => j.date === today()), live = t.filter(j => stepOf(j.status) >= 0).sort((a, b) => stepOf(b.status) - stepOf(a.status)), booked = t.filter(j => j.status === 'booked').sort((a, b) => a.time < b.time ? -1 : 1), done = t.filter(j => j.status === 'done'), later = soon(db.jobs.filter(j => j.date > today()));
  return head('Today', nice(today()), `<button type="button" class="btn" data-new>${ic('plus')} New car</button>`) + `<div class="stats"><div class="glass"><strong>${live.length}</strong><span>in the shop</span></div><div class="glass"><strong>${inr(t.reduce((a, j) => a + j.paid, 0))}</strong><span>collected today</span></div><div class="glass"><strong>${inr(live.reduce((a, j) => a + due(j), 0))}</strong><span>to collect</span></div></div>
  <h2>In the shop</h2><div class="list">${live.map(jobRow).join('') || '<p class="empty">No cars right now. Tap New car when one comes in.</p>'}</div>${booked.length ? `<h2>Booked for today</h2><div class="list">${booked.map(jobRow).join('')}</div>` : ''}${later.length ? `<h2>Coming up</h2><div class="list">${later.map(jobRow).join('')}</div>` : ''}${done.length ? `<h2>Finished</h2><div class="list">${done.map(jobRow).join('')}</div>` : ''}`; };
S.people = () => {
  const q = find.toLowerCase().replace(/\s/g, ''); let l = db.customers.map(c => ({ c, l: last(c.id), d: duesOf(c.id) })); const away = l.filter(x => x.l && days(x.l, today()) > 30);
  l = (filter === 'away' ? away : filter === 'due' ? l.filter(x => x.d) : l).filter(x => (x.c.name + x.c.plate + x.c.vehicle).toLowerCase().replace(/\s/g, '').includes(q)).sort((a, b) => (b.l || '') < (a.l || '') ? -1 : 1);
  return head('Customers', `${db.customers.length} saved`) + `<input class="search glass" type="search" value="${h(find)}" placeholder="Name or vehicle number" aria-label="Search customers"><div class="chips">${[['all', 'All'], ['away', `Not seen for 30 days (${away.length})`], ['due', 'Has dues']].map(([k, n]) => `<button type="button" data-filter="${k}" aria-pressed="${filter === k}">${n}</button>`).join('')}</div>
  <div class="list">${l.map(({ c, l, d }) => `<div class="row glass"><span class="mid">${plate(c.plate)}<b>${h(c.name)}</b><small>${h(c.vehicle)}. ${l ? (days(l, today()) ? `Last here ${days(l, today())} days ago` : 'Here today') : 'Not washed yet'}</small></span><span class="end">${d ? `<b class="due">${inr(d)} due</b>` : ''}<button type="button" class="mini" data-remind="${h(c.id)}">Remind</button></span></div>`).join('') || '<p class="empty">Nobody matches. Clear the search or pick All.</p>'}</div>`; };
S.money = () => {
  const w = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6)).map(d => [d, db.jobs.filter(j => j.date === d).reduce((a, j) => a + j.paid, 0)]), mx = Math.max(1, ...w.map(x => x[1])), owe = db.jobs.filter(j => j.status === 'done' && due(j));
  return head('Money', 'Last 7 days') + `<div class="glass card"><strong class="big">${inr(w.reduce((a, x) => a + x[1], 0))}</strong><div class="week">${w.map(([d, v]) => `<div><span>${v ? inr(v) : ''}</span><i style="height:${v / mx * 100}%"></i><b>${new Date(d + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short' })}</b></div>`).join('')}</div></div>
  <h2>Money to collect</h2><div class="list">${owe.map(j => { const c = cust(j.customer); return `<div class="row glass"><span class="mid">${plate(c.plate)}<b>${h(c.name)}</b><small>${h(names(j))}, ${nice(j.date)}</small></span><span class="end"><b class="due">${inr(due(j))}</b><button type="button" class="mini" data-collect="${h(j.id)}">Got it</button></span></div>`; }).join('') || '<p class="empty">Nothing pending. Everyone has paid.</p>'}</div>`; };
S.data = () => head('Excel file', 'All data in one workbook') + `<div class="glass card stack"><p>Services, customers and jobs are kept in one Excel file. Download it any time, change prices in Excel, and load it back.</p><button type="button" class="btn" data-xl="save">Download Excel</button><label class="btn soft">Load an Excel file<input type="file" accept=".xlsx" data-xl="open"></label><button type="button" class="btn soft" data-xl="reset">Go back to sample data</button><p class="err" role="alert"></p></div><p class="fine">In this demo, changes are saved only in this browser. Going live needs a private online database, so all phones see the same data and customer details stay safe.</p>`;
S.mine = () => {
  const c = cust(me), next = soon(db.jobs.filter(x => x.customer === me && x.date >= today())), when = x => `${x.date === today() ? 'Today' : nice(x.date)}, ${clock(x.time)}`, j = db.jobs.filter(x => x.customer === me && x.date === today() && x.status !== 'done' && x.status !== 'booked').sort((a, b) => stepOf(b.status) - stepOf(a.status))[0], washes = db.jobs.filter(x => x.customer === me && x.status === 'done').length, N = db.settings.wash_card, k = washes % N;
  let top; if (j) { const s = stepOf(j.status); top = `<div class="glass card live"><div class="now"><small>${h(c.vehicle)} is now</small><strong>${s === 4 ? 'Ready' : ['Waiting', 'Being washed', 'Getting cleaned inside', 'Being checked'][s]}</strong></div><ol class="steps">${STEPS.map((x, i) => `<li class="${i < s || s === 4 ? 'did' : i === s ? 'is' : ''}"><b>${x[1]}</b><small>${x[2]}</small></li>`).join('')}</ol><div class="agreed">${ic('lock')}<span><b>${inr(j.price)}</b> agreed at ${clock(j.time)}</span></div><small class="what">${h(names(j))}</small></div>${j.marks ? `<h2>Marks noted at drop-off</h2><div class="glass card">${diagram(j.marks)}<p class="note">${j.marks.split(';').length} old ${j.marks.split(';').length > 1 ? 'marks were' : 'mark was'} recorded with you there.</p></div>` : ''}`; }
  else top = `<div class="glass card"><div class="now"><small>${h(c.vehicle)}</small><strong>${next[0] ? when(next[0]) : 'Not in the shop'}</strong></div><p class="note">${next[0] ? `Booked: ${h(names(next[0]))}, ${inr(next[0].price)}` : 'Book a time and skip the queue.'}</p><button type="button" class="btn" data-go="book">Book a slot</button></div>`;
  const more = j ? next : next.slice(1); return head(plate(c.plate), '') + top + (more.length ? `<h2>Next visit</h2><div class="list">${more.map(x => `<div class="row glass"><span class="mid"><b>${when(x)}</b><small>${h(names(x))}</small></span><span class="end"><b>${inr(x.price)}</b></span></div>`).join('')}</div>` : '') + `<h2>Wash card</h2><div class="glass card"><div class="stamps">${Array.from({ length: N }, (_, i) => `<i class="${i < k ? 'on' : ''}">${i === N - 1 ? 'Free' : i + 1}</i>`).join('')}</div><p class="note">${N - k} more and your next foam wash is free. <em>Sample offer.</em></p></div>`; };
const draft = { ids: ['foam'], day: 0, time: '' };
S.book = () => {
  const c = cust(me), size = c.size, d = addDays(today(), draft.day), slots = ['09:00', '09:45', '10:30', '11:15', '12:00', '14:00', '14:45', '15:30', '16:30', '17:15', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'], n = priceOf(draft.ids, size), full = s => db.jobs.filter(j => j.date === d && j.status !== 'done' && Math.abs(toM(j.time) - toM(s)) < 23).length >= 2 || (!draft.day && toM(s) < toM(nowT()) + 15);
  return head('Book a slot', h(c.vehicle)) + `<h2>What does it need?</h2><div class="picks">${db.services.filter(s => s[size] !== '').map(s => `<label class="pick glass"><input type="checkbox" data-svc="${h(s.id)}" ${draft.ids.includes(s.id) ? 'checked' : ''}><span><b>${h(s.name)}</b><small>${inr(s[size])}</small></span></label>`).join('')}</div><h2>When?</h2><div class="chips">${[0, 1, 2, 3].map(i => `<button type="button" data-day="${i}" aria-pressed="${draft.day === i}">${i ? (i === 1 ? 'Tomorrow' : nice(addDays(today(), i))) : 'Today'}</button>`).join('')}</div><div class="slots">${slots.map(s => `<button type="button" data-slot="${s}" ${full(s) ? 'disabled' : ''} aria-pressed="${draft.time === s}">${clock(s)}</button>`).join('')}</div><div class="pay glass"><span><small>Fixed price</small><b>${inr(n)}</b></span><button type="button" class="btn" data-book ${draft.ids.length && draft.time && !full(draft.time) ? '' : 'disabled'}>Book it</button></div>`; };
const toM = s => { const [a, b] = String(s).split(':').map(Number); return a * 60 + b; };
S.bills = () => { const l = db.jobs.filter(j => j.customer === me && j.status === 'done').sort((a, b) => a.date < b.date ? 1 : -1); return head('My visits', `${l.length} so far`) + `<div class="list">${l.map(j => `<div class="row glass"><span class="mid"><b>${nice(j.date)}</b><small>${h(names(j))}</small></span><span class="end"><b>${inr(j.price)}</b><small>${due(j) ? inr(due(j)) + ' due' : (j.method === 'UPI' ? 'Paid by UPI' : 'Paid in cash')}</small></span></div>`).join('') || '<p class="empty">Your visits will show here after the first wash.</p>'}</div>`; };

function render(keep) {
  document.body.dataset.who = who || 'none'; const y = scrollY;
  if (!who) { view.innerHTML = S.login(); return; }
  view.innerHTML = `<header class="top"><a href="./" target="_top"><b>SYS</b> Foam Car Wash</a><button type="button" class="mini" data-out>${ic('out')} Log out</button></header>` + S[tab]() + (who === 'owner' ? bar([['today', 'Today', 'home'], ['people', 'Customers', 'people'], ['money', 'Money', 'money'], ['data', 'Excel', 'file']], tab) : bar([['mine', 'My car', 'clock'], ['book', 'Book', 'cal'], ['bills', 'Visits', 'file']], tab));
  scrollTo(0, keep ? y : 0);
}
const go = t => { tab = t; render(); };
const enter = (role, id) => { who = role; me = id; try { if (!params.has('demo')) sessionStorage.setItem('sys-who', JSON.stringify([role, id])); } catch {} go(role === 'owner' ? 'today' : want ? 'book' : 'mine'); };

/* ---------- owner: one car ---------- */
let openJob = null;
function jobSheet(id) {
  openJob = id; const j = db.jobs.find(x => x.id === id), c = cust(j.customer), s = stepOf(j.status), ticks = j.checks;
  sheet.innerHTML = `<div class="grab"></div><button type="button" class="x" data-close aria-label="Close">Close</button><div class="title">${plate(c.plate)}<h2>${h(c.vehicle)}</h2><p>${h(c.name)}</p></div>
  <div class="agreed">${ic('lock')}<span><b>${inr(j.price)}</b> ${j.status === 'booked' ? 'booked for' : 'agreed at'} ${clock(j.time)}</span></div><p class="note">${h(names(j))}</p>
  ${j.status === 'booked' ? `<button type="button" class="btn" data-arrive>Car has arrived</button>` : j.status === 'done' ? `<p class="note">${due(j) ? inr(due(j)) + ' still to collect.' : (j.method === 'UPI' ? 'Paid by UPI.' : 'Paid in cash.')}</p>${due(j) ? `<button type="button" class="btn" data-collect="${h(j.id)}">Mark as paid</button>` : ''}` : `
  <h3>Where is the car?</h3><div class="pipe">${STEPS.map((x, i) => `<button type="button" data-step="${x[0]}" aria-pressed="${i === s}" class="${i < s ? 'did' : ''}" ${x[0] === 'ready' && ticks < CHECKS.length ? 'disabled' : ''}>${x[1]}</button>`).join('')}</div>
  <h3>Before it is ready <small>${ticks} of ${CHECKS.length}</small></h3><div class="checks">${CHECKS.map((t, i) => `<label><input type="checkbox" data-check="${i}" ${i < ticks ? 'checked' : ''} ${i > ticks ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</div>
  ${j.marks ? `<h3>Marks noted at drop-off</h3>${diagram(j.marks)}` : ''}
  <div class="two"><button type="button" class="btn soft" data-tell>Tell customer</button>${s === 4 ? `<button type="button" class="btn" data-paid="UPI">Paid by UPI</button><button type="button" class="btn" data-paid="Cash">Paid in cash</button>` : ''}</div>`}`;
  if (!sheet.open) sheet.showModal();
}
/* ---------- owner: new car ---------- */
let nw;
function newSheet(first) {
  if (first) nw = { size: 'hatch', ids: ['foam'], marks: '', ok: false, plate: '', name: '', vehicle: '', phone: '' };
  const n = priceOf(nw.ids, nw.size);
  sheet.innerHTML = `<div class="grab"></div><button type="button" class="x" data-close aria-label="Close">Close</button><div class="title"><h2>New car</h2></div><form data-form="new"><div class="two"><label>Vehicle number<input name="plate" required autocapitalize="characters" autocomplete="off" value="${h(nw.plate)}" placeholder="TS 00 AB 1234"></label><label>Customer name<input name="name" required autocomplete="off" value="${h(nw.name)}"></label></div>
  <label>Which vehicle?<input name="vehicle" autocomplete="off" value="${h(nw.vehicle)}" placeholder="White hatchback"></label><div class="chips">${Object.entries(SIZE).map(([k, v]) => `<button type="button" data-size="${k}" aria-pressed="${nw.size === k}">${v}</button>`).join('')}</div>
  <h3>Work</h3><div class="picks">${db.services.filter(s => s[nw.size] !== '').map(s => `<label class="pick"><input type="checkbox" data-nsvc="${h(s.id)}" ${nw.ids.includes(s.id) ? 'checked' : ''}><span><b>${h(s.name)}</b><small>${inr(s[nw.size])}</small></span></label>`).join('')}</div>
  <h3>Tap to note old scratches</h3>${diagram(nw.marks, true)}${nw.marks ? '<button type="button" class="plain" data-unmark>Remove last mark</button>' : ''}
  <label class="ok"><input type="checkbox" name="ok" required ${nw.ok ? 'checked' : ''}><span>Customer agrees to <b>${inr(n)}</b> and the marks above</span></label><p class="err" role="alert"></p><button class="btn" ${nw.ids.length ? '' : 'disabled'}>Start the job</button></form>`;
  if (!sheet.open) sheet.showModal();
}
const keepForm = () => { const f = $('[data-form=new]'); if (f) for (const k of ['plate', 'name', 'vehicle']) nw[k] = f[k].value; };

/* ---------- actions ---------- */
let want = null;
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-marks]'); if (e.target === sheet) return sheet.close(); if (!b) return; const d = b.dataset, j = openJob && db?.jobs.find(x => x.id === openJob);
  if (d.role) { S.role = d.role; render(); $('input', view)?.focus(); }
  else if (d.go) go(d.go); else if (d.job) jobSheet(d.job); else if ('new' in d) newSheet(true); else if ('close' in d) sheet.close();
  else if (d.filter) { filter = d.filter; render(true); }
  else if (d.remind) { const c = cust(d.remind), l = last(c.id), o = duesOf(c.id); share(`Hi ${c.name.replace(' (sample)', '')}, this is SYS Foam Car Wash. ${o ? `A small reminder: ${inr(o)} is pending for your ${c.vehicle}. ` : ''}${l ? `Your ${c.vehicle} was last washed ${days(l, today())} days ago. ` : ''}Would you like to book a time this week?`); }
  else if (d.collect) { const k = db.jobs.find(x => x.id === d.collect); k.paid = k.price; k.method ||= 'Cash'; save(); if (sheet.open) sheet.close(); toast(`${inr(k.price)} marked as paid`); render(true); }
  else if (d.step) { j.status = d.step; save(); jobSheet(j.id); toast(`Moved to ${STEPS[stepOf(d.step)][1]}`); }
  else if ('arrive' in d) { j.status = 'waiting'; j.time = nowT(); save(); jobSheet(j.id); }
  else if ('tell' in d) { const c = cust(j.customer); share(`Hi ${c.name.replace(' (sample)', '')}, your ${c.vehicle} (${c.plate}) at SYS Foam Car Wash: ${STEPS[stepOf(j.status)][1]}. ${j.status === 'ready' ? `You can collect it now. Amount: ${inr(due(j))}, as agreed.` : `Agreed price: ${inr(j.price)}.`}`); }
  else if (d.paid) { j.paid = j.price; j.method = d.paid; j.status = 'done'; save(); sheet.close(); toast(`${inr(j.price)} collected${d.paid === 'UPI' ? ' by UPI' : ' in cash'}`); }
  else if (d.size) { keepForm(); nw.size = d.size; nw.ok = false; nw.ids = nw.ids.filter(i => svc(i)[d.size] !== ''); newSheet(); }
  else if ('unmark' in d) { keepForm(); nw.marks = nw.marks.split(';').slice(0, -1).join(';'); newSheet(); }
  else if ('marks' in d) { const r = b.getBoundingClientRect(); keepForm(); nw.marks = [nw.marks, `${Math.round((e.clientX - r.left) / r.width * 100)}:${Math.round((e.clientY - r.top) / r.height * 100)}`].filter(Boolean).slice(-12).join(';'); const y = sheet.scrollTop; newSheet(); sheet.scrollTop = y; }
  else if (d.day) { draft.day = +d.day; draft.time = ''; render(true); } else if (d.slot) { draft.time = d.slot; render(true); }
  else if ('book' in d) { const c = cust(me), n = priceOf(draft.ids, c.size), dd = addDays(today(), draft.day); db.jobs.push({ id: nextId('J', db.jobs), date: dd, time: draft.time, customer: me, services: draft.ids.join('+'), price: n, status: 'booked', paid: 0, method: '', marks: '', checks: 0 }); save(); toast(`Booked: ${draft.day ? nice(dd) : 'today'}, ${clock(draft.time)}`); draft.time = ''; want = null; go('mine'); }
  else if (d.xl === 'save') { const f = { Services: db.services, Customers: db.customers, Jobs: db.jobs, Settings: [{ key: 'owner_pin', value: db.settings.owner_pin }, { key: 'wash_card', value: db.settings.wash_card }] }, a = document.createElement('a'); a.href = URL.createObjectURL(writeXlsx(f)); a.download = `sys-data-${today()}.xlsx`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  else if (d.xl === 'reset') load().then(x => { db = x; save(); toast('Sample data is back'); render(); });
  else if ('out' in d) { who = null; try { sessionStorage.removeItem('sys-who'); } catch {} render(); }
});
document.addEventListener('change', async e => {
  const d = e.target.dataset, tog = (l, k, on) => on ? [...new Set([...l, k])] : l.filter(x => x !== k);
  if (d.check) { const j = db.jobs.find(x => x.id === openJob); j.checks = e.target.checked ? +d.check + 1 : +d.check; if (j.checks < CHECKS.length && j.status === 'ready') j.status = 'checking'; save(); const y = sheet.scrollTop; jobSheet(j.id); sheet.scrollTop = y; $(`[data-check="${Math.min(j.checks, 5)}"]`)?.focus({ preventScroll: true }); }
  else if (d.svc) { draft.ids = tog(draft.ids, d.svc, e.target.checked); render(true); } else if (d.nsvc) { keepForm(); nw.ok = false; nw.ids = tog(nw.ids, d.nsvc, e.target.checked); const y = sheet.scrollTop; newSheet(); sheet.scrollTop = y; }
  else if (d.xl === 'open' && e.target.files[0]) { try { db = await load(await e.target.files[0].arrayBuffer()); save(); toast('Excel file loaded'); go('today'); } catch (x) { $('.err', view).textContent = `${x.message} Use a file downloaded from this page.`; } }
  else if (e.target.name === 'ok') nw.ok = e.target.checked;
});
document.addEventListener('input', e => { if (e.target.matches('.search')) { find = e.target.value; const p = e.target.selectionStart; render(true); const i = $('.search'); i.focus(); i.setSelectionRange(p, p); } });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, k = f.dataset.form, bad = m => { $('.err', f).textContent = m; }, norm = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (k === 'owner') f.pin.value === db.settings.owner_pin ? enter('owner') : bad('That PIN is not right. For the demo, use 1234.');
  if (k === 'customer') { const c = db.customers.find(x => norm(x.plate) === norm(f.plate.value)); c ? enter('customer', c.id) : bad('We don’t have that number yet. For the demo, use TS 00 AA 0001.'); }
  if (k === 'new') { keepForm(); if (norm(nw.plate).length < 6) return bad('Check the vehicle number. It looks too short.'); let c = db.customers.find(x => norm(x.plate) === norm(nw.plate)); if (!c) { c = { id: nextId('C', db.customers), name: nw.name.trim(), phone: '', size: nw.size, vehicle: nw.vehicle.trim() || SIZE[nw.size], plate: nw.plate.toUpperCase().trim(), note: '' }; db.customers.push(c); }
    db.jobs.push({ id: nextId('J', db.jobs), date: today(), time: nowT(), customer: c.id, services: nw.ids.join('+'), price: priceOf(nw.ids, nw.size), status: 'waiting', paid: 0, method: '', marks: nw.marks, checks: 0 }); save(); sheet.close(); toast(`${c.plate} is in the queue`); tab = 'today'; }
});
sheet.addEventListener('close', () => { openJob = null; if (who) render(true); });
addEventListener('pointermove', e => { document.body.style.setProperty('--mx', e.clientX / innerWidth); document.body.style.setProperty('--my', e.clientY / innerHeight); }, { passive: true });

/* ---------- start ---------- */
try {
  const s = stored(); db = s && s.day === today() ? s : null; if (!db) { db = await load(); save(); }
  const m = location.hash.match(/^#book(?:=(\w+):([\w+]*))?/); if (m) { want = true; const ids = (m[2] || '').split('+').filter(i => db.services.some(x => x.id === i)); if (ids.length) draft.ids = ids; }
  if (params.get('as') === 'owner') S.role = 'owner';
  let w = null; try { w = JSON.parse(sessionStorage.getItem('sys-who')); } catch {}
  if (params.get('demo') === 'customer') enter('customer', 'C01'); else if (w && !params.has('as')) enter(...w); else render();
} catch (e) { view.innerHTML = `<div class="glass card"><h1>The app could not start</h1><p>${h(e.message)}</p><p>Reload the page. If it still fails, open the site through its web address, not as a file.</p></div>`; }
