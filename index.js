const DEFAULT_ITEMS = [
  { id: 1, ico: '🩸', kh: 'ឈាមទា', en: 'Duck blood', pr: 4000, cat: 'hotpot', st: 50 },
  { id: 2, ico: '🍢', kh: 'ប្រហិត', en: 'Meatballs', pr: 4500, cat: 'hotpot', st: 50 },
  { id: 3, ico: '🍗', kh: 'ជើងមាន់', en: 'Chicken feet', pr: 5000, cat: 'hotpot', st: 40 },
  { id: 4, ico: '🥢', kh: 'ផាក់ឡូវចានតូច', en: 'Pork intestine set', pr: 6000, cat: 'hotpot', st: 30 },
  { id: 5, ico: '🥩', kh: 'សាច់បាងចានតូច', en: 'Pork set', pr: 7000, cat: 'hotpot', st: 40 },
  { id: 6, ico: '🥩', kh: 'សាច់គោចានតូច', en: 'Beef set', pr: 8000, cat: 'hotpot', st: 40 },
  { id: 7, ico: '🥘', kh: 'ពោះគោ', en: 'Beef tripe', pr: 8000, cat: 'hotpot', st: 30 },
  { id: 8, ico: '🍜', kh: 'ស៊ុប hotpot ប្រហិត', en: 'Hotpot soup, meatballs', pr: 10500, cat: 'soup', st: 50 },
  { id: 9, ico: '🍜', kh: 'ស៊ុបសាច់គោ', en: 'Beef hotpot soup', pr: 12000, cat: 'soup', st: 50 },
  { id: 10, ico: '🍜', kh: 'ផាក់ឡូវស៊ុប', en: 'Pork intestine soup', pr: 12000, cat: 'soup', st: 40 },
  { id: 11, ico: '🍜', kh: 'ស៊ុប hotpot ពោះគោ', en: 'Hotpot soup, tripe', pr: 12000, cat: 'soup', st: 40 },
  { id: 12, ico: '🍜', kh: 'សាច់បាងស៊ុប', en: 'Pork hotpot soup', pr: 12500, cat: 'soup', st: 40 },
  { id: 13, ico: '🌶️', kh: 'ម៉ាឡាតាំងទឹកដោះគោ', en: 'Mala tang, milk broth', pr: 13000, cat: 'soup', st: 35 },
  { id: 14, ico: '🍵', kh: 'តែត្រឡាច', en: 'Herbal tea', pr: 2500, cat: 'drink', st: 100 },
  { id: 15, ico: '🍋', kh: 'តែតើយ', en: 'Kumquat tea', pr: 3000, cat: 'drink', st: 100 },
  { id: 16, ico: '🧊', kh: 'តែគូលែន', en: 'Lychee tea', pr: 2500, cat: 'drink', st: 100 },
  { id: 17, ico: '🥟', kh: 'នំស្រួយ', en: 'Crispy snack', pr: 2000, cat: 'drink', st: 60 }
];

// ស្តុកវត្ថុធាតុដើម និងសម្ភារៈ (ឯកតាគោល: g, ml, pcs)
let rawStock = JSON.parse(localStorage.getItem('lg_raw_stock')) || {
  beef_g:     { name: 'សាច់គោ (Beef)', qty: 5000, unit: 'g' },
  soup_ml:    { name: 'ទឹកស៊ុប (Soup)', qty: 10000, unit: 'ml' },
  noodle_pcs: { name: 'មី (Noodle)', qty: 100, unit: 'pcs' },
  bowl_pcs:   { name: 'ចានធំ (Large bowl)', qty: 50, unit: 'pcs' },
  spoon_pcs:  { name: 'ស្លាបព្រា (Spoon)', qty: 50, unit: 'pcs' },
  chop_pcs:   { name: 'ចង្កិះ (Chopsticks)', qty: 50, unit: 'pcs' }
};

// រូបមន្តវត្ថុធាតុដើមសម្រាប់ ១ ចាន (តាម item.id)
const RECIPE = {
  9: { // ស៊ុបសាច់គោ (ចានធំ)
    beef_g: 50,
    soup_ml: 50,
    noodle_pcs: 1,
    bowl_pcs: 1,
    spoon_pcs: 1,
    chop_pcs: 1
  }
};

let items = JSON.parse(localStorage.getItem('lg_items')) || DEFAULT_ITEMS;
let orders = JSON.parse(localStorage.getItem('lg_orders')) || [];
let cart = [];
let curCat = 'all';

const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString('en-US') + '៛';

function fmtQty(qty, unit) {
  if (unit === 'g') {
    return qty >= 1000 ? `${qty.toLocaleString()}g (${(qty / 1000).toFixed(2)}kg)` : `${qty.toLocaleString()}g`;
  }
  if (unit === 'ml') {
    return qty >= 1000 ? `${qty.toLocaleString()}ml (${(qty / 1000).toFixed(2)}L)` : `${qty.toLocaleString()}ml`;
  }
  return `${qty.toLocaleString()} ${unit}`;
}

function deductRawStock(soldCart) {
  soldCart.forEach(c => {
    const rec = RECIPE[c.id];
    if (!rec) return;
    Object.entries(rec).forEach(([key, perUnit]) => {
      if (rawStock[key]) {
        rawStock[key].qty = Math.max(0, rawStock[key].qty - perUnit * c.qty);
      }
    });
  });
  localStorage.setItem('lg_raw_stock', JSON.stringify(rawStock));
}

// 1. ប្តូរផ្ទាំង Tab (Order / Menu / Stock)
document.querySelectorAll('#nav button[data-t]').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('#nav button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    ['order', 'menu', 'stock'].forEach(v => $('v-' + v).hidden = btn.dataset.t !== v);
    if (btn.dataset.t === 'menu') renderMenuList();
    if (btn.dataset.t === 'stock') renderStock();
  };
});

// 2. បង្ហាញ Category Tabs
function renderTabs() {
  const cats = [
    { id: 'all', label: 'ទាំងអស់ All' },
    { id: 'hotpot', label: 'បន្ទះ Hotpot' },
    { id: 'soup', label: 'ស៊ុប Soup' },
    { id: 'drink', label: 'ភេសជ្ជៈ Drinks' }
  ];
  $('ctabs').innerHTML = cats.map(c =>
    `<button class="tab ${curCat === c.id ? 'active' : ''}" onclick="setCat('${c.id}')">${c.label}</button>`
  ).join('');
}

window.setCat = c => { curCat = c; renderTabs(); renderGrid(); };

// 3. បង្ហាញកាតមុខម្ហូប
function renderGrid() {
  const list = curCat === 'all' ? items : items.filter(i => i.cat === curCat);
  $('grid').innerHTML = list.map(i => `
    <div class="item" onclick="addToCart(${i.id})">
      <div class="ico">${i.ico}</div>
      <div class="kh">${i.kh}</div>
      <div class="en">${i.en}</div>
      <div class="pr">${fmt(i.pr)}</div>
    </div>
  `).join('');
}

// 4. Cart & គិតលុយ
window.addToCart = id => {
  const item = items.find(i => i.id === id);
  if (!item || item.st <= 0) return alert('អស់ស្តុកហើយ! Out of stock!');
  const found = cart.find(c => c.id === id);
  if (found) found.qty++;
  else cart.push({ ...item, qty: 1 });
  renderCart();
};

window.chgQty = (id, d) => {
  const idx = cart.findIndex(c => c.id === id);
  if (idx > -1) {
    cart[idx].qty += d;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
  }
  renderCart();
};

function renderCart() {
  $('no').textContent = orders.length + 1;
  if (!cart.length) {
    $('lines').innerHTML = `<div class="empty-msg">ចុចមុខម្ហូបដើម្បីបន្ថែម Tap an item to add</div>`;
  } else {
    $('lines').innerHTML = cart.map(c => `
      <div class="line">
        <div><b>${c.ico} ${c.kh}</b><br><small>${fmt(c.pr)} x ${c.qty}</small></div>
        <div>
          <button class="qty-btn" onclick="chgQty(${c.id}, -1)">-</button>
          <span style="margin:0 6px">${c.qty}</span>
          <button class="qty-btn" onclick="chgQty(${c.id}, 1)">+</button>
        </div>
      </div>
    `).join('');
  }
  const total = cart.reduce((s, c) => s + c.pr * c.qty, 0);
  $('tot').textContent = fmt(total);
  $('usd').textContent = `≈ $${(total / 4000).toFixed(2)}`;
  calcChange();
}

function calcChange() {
  const total = cart.reduce((s, c) => s + c.pr * c.qty, 0);
  const paid = Number($('paid').value) || 0;
  $('chg').textContent = paid >= total && total > 0 ? `ប្រាក់អាប់ Change: ${fmt(paid - total)}` : '';
}

$('paid').oninput = calcChange;
$('clr').onclick = () => { cart = []; $('paid').value = ''; $('note').value = ''; renderCart(); };

// 5. វាយបុងចុងភៅ (Kitchen Ticket - KOT)
$('kot').onclick = () => {
  if (!cart.length) return alert('សូមជ្រើសរើសមុខម្ហូបជាមុន!');
  const orderNo = orders.length + 1;
  const tbl = $('tbl').value.trim() || 'ទូទៅ (General)';
  const type = $('type').value;
  const note = $('note').value.trim();
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  $('print-area').innerHTML = `
    <div class="slip-center">
      <b style="font-size:17px">👨‍🍳 បុងចុងភៅ (KITCHEN)</b><br>
      <b>LONG GE Hotpot Express</b>
    </div>
    <div class="slip-line"></div>
    <div class="slip-row"><span>Order: <b>#${orderNo}</b></span><span>ម៉ោង: ${now}</span></div>
    <div class="slip-row"><span>តុ/ឈ្មោះ: <b style="font-size:15px">${tbl}</b></span></div>
    <div class="slip-row"><span>ប្រភេទ: <b>${type}</b></span></div>
    ${note ? `<div style="margin-top:4px;border:1px solid #000;padding:4px"><b>ចំណាំ:</b> ${note}</div>` : ''}
    <div class="slip-line"></div>
    ${cart.map(c => `
      <div class="slip-row kot-item">
        <span>${c.kh}</span>
        <span>x ${c.qty}</span>
      </div>
    `).join('')}
    <div class="slip-line"></div>
    <div class="slip-center"><small>សូមរៀបចំជូនភ្ញៀវតាមលំដាប់</small></div>
  `;

  window.print();
};

// 6. គិតលុយ & កាត់ស្តុកមុខម្ហូប + ស្តុកវត្ថុធាតុដើម
$('pay').onclick = () => {
  if (!cart.length) return alert('សូមជ្រើសរើសមុខម្ហូបជាមុន!');
  const total = cart.reduce((s, c) => s + c.pr * c.qty, 0);
  const paid = Number($('paid').value) || total;
  const change = Math.max(0, paid - total);
  const orderNo = orders.length + 1;
  const tbl = $('tbl').value.trim() || '-';
  const type = $('type').value;
  const now = new Date().toLocaleString();

  cart.forEach(c => {
    const it = items.find(i => i.id === c.id);
    if (it) it.st = Math.max(0, it.st - c.qty);
  });
  deductRawStock(cart);

  orders.unshift({
    no: orderNo,
    time: new Date().toLocaleTimeString(),
    type,
    tbl,
    total,
    items: [...cart]
  });

  localStorage.setItem('lg_items', JSON.stringify(items));
  localStorage.setItem('lg_orders', JSON.stringify(orders));

  $('print-area').innerHTML = `
    <div class="slip-center">
      <b style="font-size:16px">🍜 LONG GE Hotpot Express</b><br>
      <small>វិក្កយបត្រ / RECEIPT</small>
    </div>
    <div class="slip-line"></div>
    <div class="slip-row"><span>Order #${orderNo}</span><span>តុ: ${tbl}</span></div>
    <div><small>${now} (${type})</small></div>
    <div class="slip-line"></div>
    ${cart.map(c => `
      <div class="slip-row">
        <span>${c.kh} x${c.qty}</span>
        <span>${fmt(c.pr * c.qty)}</span>
      </div>
    `).join('')}
    <div class="slip-line"></div>
    <div class="slip-row" style="font-size:15px"><b>សរុប Total:</b><b>${fmt(total)}</b></div>
    <div class="slip-row"><span>ប្រាក់ដុល្លារ:</span><span>$${(total / 4000).toFixed(2)}</span></div>
    <div class="slip-row"><span>ប្រាក់ទទួល:</span><span>${fmt(paid)}</span></div>
    <div class="slip-row"><span>ប្រាក់អាប់:</span><span>${fmt(change)}</span></div>
    <div class="slip-line"></div>
    <div class="slip-center"><small>សូមអរគុណ! Thank You!</small></div>
  `;

  cart = []; $('paid').value = ''; $('tbl').value = ''; $('note').value = '';
  renderCart();
  window.print();
};

// 7. គ្រប់គ្រង Menu & Stock
$('addItem').onclick = () => {
  const kh = $('nK').value.trim(), pr = Number($('nP').value);
  if (!kh || !pr) return alert('សូមបំពេញឈ្មោះ និងតម្លៃ!');
  items.push({
    id: Date.now(),
    ico: $('nI').value || '🍲',
    kh,
    en: $('nE').value || '',
    pr,
    cat: $('nC').value,
    st: Number($('nS').value) || 20
  });
  localStorage.setItem('lg_items', JSON.stringify(items));
  ['nI','nK','nE','nP','nS'].forEach(id => $(id).value = '');
  renderMenuList(); renderGrid();
};

function renderMenuList() {
  $('mlist').innerHTML = `<table><tr><th>រូប</th><th>ឈ្មោះ</th><th>តម្លៃ</th><th>ស្តុក</th><th>សកម្មភាព</th></tr>` +
    items.map(i => `<tr><td>${i.ico}</td><td>${i.kh} (${i.en})</td><td>${fmt(i.pr)}</td><td>${i.st}</td>
    <td><button onclick="delItem(${i.id})">❌</button></td></tr>`).join('') + `</table>`;
}

window.delItem = id => {
  items = items.filter(i => i.id !== id);
  localStorage.setItem('lg_items', JSON.stringify(items));
  renderMenuList(); renderGrid();
};

function renderStock() {
  if ($('sum')) {
    $('sum').innerHTML = `<div class="card" style="margin-bottom:14px"><b>ចំនួនមុខម្ហូបសរុប: ${items.length} មុខ</b></div>`;
  }

  const rawRows = Object.entries(rawStock).map(([key, r]) => `
    <tr>
      <td><b>${r.name}</b></td>
      <td><b>${fmtQty(r.qty, r.unit)}</b></td>
      <td>
        <button class="qty-btn" style="width:auto;padding:0 8px" onclick="addRaw('${key}', ${r.unit === 'pcs' ? 10 : 500})">+${r.unit === 'pcs' ? 10 : 500}</button>
        <button class="btn" style="padding:3px 10px;font-size:12px;margin-left:4px" onclick="openEditRaw('${key}')">✏️ Edit</button>
      </td>
    </tr>
  `).join('');

  const itemRows = items.map(i => `
    <tr>
      <td>${i.ico} ${i.kh}</td>
      <td><b>${i.st}</b></td>
      <td>
        <button class="qty-btn" style="width:auto;padding:0 8px" onclick="addSt(${i.id}, 10)">+10</button>
        <button class="btn" style="padding:3px 10px;font-size:12px;margin-left:4px" onclick="openEditItem(${i.id})">✏️ Edit</button>
      </td>
    </tr>
  `).join('');

  $('slist').innerHTML = `
    <b>🥩 ស្តុកវត្ថុធាតុដើម និងសម្ភារៈ (Raw Materials)</b>
    <table>
      <tr><th>ធាតុផ្សំ / សម្ភារៈ</th><th>នៅសល់</th><th>គ្រប់គ្រងស្តុក</th></tr>
      ${rawRows}
    </table>
    <br>
    <b>📦 ស្តុកមុខម្ហូប (Menu Items)</b>
    <table>
      <tr><th>មុខម្ហូប</th><th>នៅសល់</th><th>គ្រប់គ្រងស្តុក</th></tr>
      ${itemRows}
    </table>
  `;
}

// បើកផ្ទាំង Edit ស្តុកមុខម្ហូប
window.openEditItem = id => {
  const it = items.find(i => i.id === id);
  if (!it) return;
  $('mb').innerHTML = `
    <h3>✏️ កែសម្រួលស្តុក: ${it.ico} ${it.kh}</h3>
    <label style="display:block;font-size:13px;margin-bottom:4px">ចំនួនស្តុកថ្មី (Stock):</label>
    <input id="editVal" type="number" min="0" value="${it.st}">
    <button class="btn p w" onclick="saveEditItem(${it.id})">✔ រក្សាទុក Save</button>
    <button class="btn w" onclick="$('m').classList.remove('open')">បោះបង់ Cancel</button>
  `;
  $('m').classList.add('open');
  $('editVal').focus();
};

window.saveEditItem = id => {
  const it = items.find(i => i.id === id);
  const val = Number($('editVal').value);
  if (!it || isNaN(val) || val < 0) return alert('សូមបញ្ចូលចំនួនស្តុកត្រឹមត្រូវ!');
  it.st = Math.floor(val);
  localStorage.setItem('lg_items', JSON.stringify(items));
  $('m').classList.remove('open');
  renderStock();
  renderGrid();
};

// បើកផ្ទាំង Edit ស្តុកវត្ថុធាតុដើម
window.openEditRaw = key => {
  const r = rawStock[key];
  if (!r) return;
  $('mb').innerHTML = `
    <h3>✏️ កែសម្រួលស្តុក: ${r.name}</h3>
    <label style="display:block;font-size:13px;margin-bottom:4px">ចំនួនថ្មី (${r.unit}):</label>
    <input id="editRawVal" type="number" min="0" step="any" value="${r.qty}">
    <button class="btn p w" onclick="saveEditRaw('${key}')">✔ រក្សាទុក Save</button>
    <button class="btn w" onclick="$('m').classList.remove('open')">បោះបង់ Cancel</button>
  `;
  $('m').classList.add('open');
  $('editRawVal').focus();
};

window.saveEditRaw = key => {
  const r = rawStock[key];
  const val = Number($('editRawVal').value);
  if (!r || isNaN(val) || val < 0) return alert('សូមបញ្ចូលចំនួនត្រឹមត្រូវ!');
  r.qty = val;
  localStorage.setItem('lg_raw_stock', JSON.stringify(rawStock));
  $('m').classList.remove('open');
  renderStock();
};

window.addRaw = (key, amount) => {
  if (!rawStock[key]) return;
  rawStock[key].qty += amount;
  localStorage.setItem('lg_raw_stock', JSON.stringify(rawStock));
  renderStock();
};

window.addSt = (id, n) => {
  const it = items.find(i => i.id === id);
  if (it) it.st += n;
  localStorage.setItem('lg_items', JSON.stringify(items));
  renderStock();
};

// 8. ប្រវត្តិលក់ (History Modal)
$('hb').onclick = () => {
  $('mb').innerHTML = `<h3>📜 ប្រវត្តិលក់ (${orders.length})</h3>` +
    (orders.length ? orders.map(o => `<div style="border-bottom:1px solid #eee;padding:8px 0">
      <b>Order #${o.no}</b> (${o.time}) - តុ: ${o.tbl}<br>
      <small>${o.items.map(x => `${x.kh} x${x.qty}`).join(', ')}</small><br>
      <b style="color:#8e1c17">${fmt(o.total)}</b>
    </div>`).join('') : '<p>មិនទាន់មានទិន្នន័យលក់ទេ</p>') +
    `<button class="btn p w" onclick="$('m').classList.remove('open')">បិទ Close</button>`;
  $('m').classList.add('open');
};

renderTabs();
renderGrid();
renderCart();