const defaults = { name: 'HARDLUXE', handle: 'hardluxe', phone: '6283137151635' };
let profile = { ...defaults };
try {
  const saved = localStorage.getItem('hardluxe-profile');
  if (saved) profile = { ...defaults, ...JSON.parse(saved) };
  else {
    const previous = JSON.parse(localStorage.getItem('glitzy-profile') || '{}');
    profile.phone = previous.phone || defaults.phone;
  }
} catch {}
if (!profile.phone) profile.phone = defaults.phone;
const byId = id => document.getElementById(id);
const dialog = byId('dialog');
const body = byId('dialogBody');
const actions = byId('dialogActions');
let toastTimer;
function toast(message) {
  byId('toast').textContent = message;
  byId('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => byId('toast').classList.remove('show'), 2600);
}
function render() {
  byId('displayName').textContent = profile.name;
  byId('handle').textContent = '@' + profile.handle;
  byId('promoSub').textContent = 'Join ' + profile.name + ' and build your own page.';
  document.title = profile.name;
}
function openDialog(title) {
  byId('dialogTitle').textContent = title;
  body.replaceChildren();
  actions.replaceChildren();
  if (!dialog.open) dialog.showModal();
}
function action(label, fn) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', fn);
  actions.append(button);
}
function field(label, value, placeholder, type = 'text') {
  const wrapper = document.createElement('label');
  wrapper.textContent = label;
  const input = document.createElement('input');
  input.type = type;
  input.value = value;
  input.placeholder = placeholder;
  wrapper.append(input);
  body.append(wrapper);
  return input;
}
function save() {
  try { localStorage.setItem('hardluxe-profile', JSON.stringify(profile)); } catch { toast('Penyimpanan lokal tidak tersedia.'); }
  render();
}
function customize() {
  openDialog('Atur halaman profil');
  const name = field('Nama profil', profile.name, 'Nama profil');
  const handle = field('Username', profile.handle, 'username');
  const phone = field('Nomor WhatsApp (kode negara)', profile.phone, '628123456789', 'tel');
  action('Simpan', () => {
    const n = name.value.trim(), h = handle.value.trim().replace(/^@/, '').replace(/\s+/g, '');
    const p = phone.value.replace(/\D/g, '');
    if (!n || !h) { toast('Nama dan username wajib diisi.'); return; }
    if (p && (p.length < 8 || p.length > 15)) { toast('Periksa nomor WhatsApp.'); return; }
    profile = { name: n, handle: h, phone: p };
    save(); dialog.close(); toast('Profil disimpan.');
  });
}
byId('contact').addEventListener('click', () => {
  if (profile.phone) {
    window.open('https://wa.me/' + profile.phone, '_blank', 'noopener,noreferrer');
  } else {
    openDialog('WhatsApp admin');
    const p = document.createElement('p');
    p.textContent = 'Nomor admin belum ditambahkan. Atur nomor WhatsApp untuk mengaktifkan tombol kontak.';
    body.append(p);
    action('Atur nomor', customize);
  }
});
byId('claim').addEventListener('click', customize);
byId('close').addEventListener('click', () => dialog.close());
byId('dialogForm').addEventListener('submit', e => e.preventDefault());
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Berhasil disalin.'); }
  catch {
    openDialog('Salin teks');
    const area = document.createElement('textarea');
    area.value = text; body.append(area);
    action('Pilih teks', () => { area.focus(); area.select(); });
    area.focus(); area.select();
  }
}
byId('share').addEventListener('click', async () => {
  if (navigator.share && location.protocol !== 'file:') {
    try { await navigator.share({ title: profile.name, url: location.href }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  await copy(location.href);
});
byId('report').addEventListener('click', () => {
  openDialog('Laporkan halaman');
  const area = document.createElement('textarea');
  area.placeholder = 'Jelaskan masalah pada halaman ini…';
  area.rows = 4;
  body.append(area);
  action('Salin laporan', () => {
    const message = area.value.trim();
    if (!message) { toast('Tulis keterangan terlebih dahulu.'); return; }
    dialog.close(); copy('Laporan ' + profile.name + '\n' + location.href + '\n' + message);
  });
});
render();



