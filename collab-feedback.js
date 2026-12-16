// Tab Beranda "Collaborative Feedback" dari Figma Redesign-Evaluee → section "Collaborative Feedback" (Desktop 1852–1863):
// Beri Feedback (satu pencarian nama/nomor pekerja + popover hasil, Apresiasi/Perlu Perbaikan, kirim dengan konfirmasi,
// kuota per periode), Terkirim (feedback yang Anda kirim) dan Untuk Saya (feedback dari rekan, tanpa nama pengirim).
// Memakai $, esc, icon, ME, emptyState dari app.js.
const CF_QUOTA = 2;
const CF_GRADE = { up: { label: 'Apresiasi', icon: 'mdi:thumb-up' }, down: { label: 'Perlu Perbaikan', icon: 'mdi:thumb-down' } };
// shortcut: direktori pekerja contoh (nama dari Figma + akun demo), NIP dibuat unik supaya pencarian nomor bisa dicoba; ganti dengan API data pegawai.
const CF_PEOPLE = [
  { name: 'Oka Fitrio', nip: '1905416', title: 'Manager Performance & Competency Mgt' },
  { name: 'Oka Fitrio P.', nip: '19245125', title: 'Mgr Risk' },
  { name: 'Irwan Oka Fitrio', nip: '19245126', title: 'Mgr Geologist' },
  { name: 'Shahid Oka Fitrio', nip: '19245127', title: 'Mgr IT' },
  { name: 'Budi Wibowo', nip: '19880321', title: 'Sr Analyst Project Control' },
  { name: 'Heru Kautsar', nip: '19050193', title: 'Sr Analyst II Performance & Competency Mgt' },
  { name: 'Muhamad Fadlin Ananta', nip: '754933', title: 'Analyst I Performance & Competency Mgt' },
  { name: 'Roehim Nuranas', nip: '752579', title: 'Sr Officer I Audit Relation' },
  { name: 'Putri Rizqiandini', nip: '748958', title: 'Analyst II Performance & Competency Mgt' },
  { name: 'Aryomekka Firdaus', nip: '777777', title: 'VP Talent Development & Recruitment' },
].filter((p) => p.nip !== ME.nip);
// shortcut: feedback hanya di memori (reload = kembali ke contoh Figma) supaya alur kuota 1/2 → 2/2 bisa didemokan ulang; simpan ke API saat ada.
const cfSent = [{ to: CF_PEOPLE.find((p) => p.nip === '19880321'), grade: 'up', date: '12 Agu 2025',
  text: 'Presentasi progres proyek sangat terstruktur dan mudah dipahami tim lintas fungsi.' }];
const cfReceived = [
  { grade: 'up', date: '12 Agu 2025', text: 'Presentasi progres proyek sangat terstruktur dan mudah dipahami tim lintas fungsi.' },
  { grade: 'down', date: '12 Agu 2025', text: 'Laporan mingguan beberapa kali terlambat. Coba pasang pengingat tiap Kamis sore.' },
  { grade: 'down', date: '12 Agu 2025', text: 'Notulen rapat koordinasi sebaiknya dibagikan di hari yang sama agar tindak lanjut tidak tertunda.' },
  { grade: 'down', date: '12 Agu 2025', text: 'Dokumen pendukung perlu dilengkapi sebelum tenggat supaya proses review lebih cepat.' },
];
let cfView = 'give';
let cfFilter = '';
let cfPick = null;
let cfGrade = '';

const cfInitials = (name) => name.split(/\s+/).filter((w) => /^[a-z]/i.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
const cfAvatar = (name) => `<span class="cf-av" aria-hidden="true">${cfInitials(name)}</span>`;
const cfChip = (g) => `<span class="cf-chip ${g}">${icon(CF_GRADE[g].icon)}${CF_GRADE[g].label}</span>`;
const cfFull = () => cfSent.length >= CF_QUOTA;

function cfRender() {
  const full = cfFull();
  const give = cfView === 'give';
  document.querySelectorAll('#cfSeg [data-cf]').forEach((t) => t.setAttribute('aria-selected', t.dataset.cf === cfView));
  $('#cfSentCount').textContent = cfSent.length;
  $('#cfRecvCount').textContent = cfReceived.length;
  $('#cfFull').hidden = !(give && full);
  $('#cfFilters').hidden = give;
  document.querySelectorAll('#cfFilters [data-grade]').forEach((f) => f.setAttribute('aria-checked', f.dataset.grade === cfFilter));
  $('#cfGive').hidden = !give;
  $('#cfList').hidden = give;

  const used = Math.min(cfSent.length, CF_QUOTA);
  $('#cfQuota').textContent = `${used} / ${CF_QUOTA}`;
  $('#cfBar').setAttribute('aria-valuenow', used);
  $('#cfBar').setAttribute('aria-valuemax', CF_QUOTA);
  $('#cfBar i').style.width = `${(used / CF_QUOTA) * 100}%`;

  // Kuota penuh (Desktop 1863): seluruh form terkunci, termasuk pencarian.
  $('#cfSearch').disabled = full;
  $('#cfSearchWrap').hidden = !!cfPick;
  $('#cfPicked').hidden = !cfPick;
  $('#cfPicked').innerHTML = cfPick ? `${cfAvatar(cfPick.name)}
    <div><b>${esc(cfPick.name)}</b><small>${esc(cfPick.nip)} · ${esc(cfPick.title)}</small></div>
    <button type="button" class="btn-outline danger" id="cfDel">${icon('mdi:trash')}Hapus</button>` : '';
  document.querySelectorAll('.cf-grade').forEach((b) => {
    b.disabled = full || !cfPick;
    b.setAttribute('aria-checked', b.dataset.grade === cfGrade);
  });
  $('#cfText').disabled = full || !cfPick || !cfGrade;
  cfSyncSend();
  if (!give) cfRenderList();
}
const cfReady = () => !cfFull() && cfPick && cfGrade && $('#cfText').value.trim();
const cfSyncSend = () => { $('#cfSend').disabled = !cfReady(); };

// Untuk Saya tanpa nama/avatar pengirim (Desktop 1862): nomor urut tetap mengikuti daftar lengkap walau difilter.
function cfRenderList() {
  const sent = cfView === 'sent';
  const all = sent ? cfSent : cfReceived;
  const list = all.filter((f) => !cfFilter || f.grade === cfFilter);
  $('#cfList').innerHTML = list.map((f) => `
    <article class="cf-item">
      <div class="cf-item-head">${sent ? cfAvatar(f.to.name) : ''}
        <div><b>${sent ? esc(f.to.name) : `Feedback ${all.indexOf(f) + 1}`}</b><small>${esc(f.date)}</small></div>${cfChip(f.grade)}
      </div>
      <p>${esc(f.text)}</p>
    </article>`).join('')
    || (cfFilter
      ? emptyState('fluent:comment-error-24-regular', `Tidak ada feedback ${CF_GRADE[cfFilter].label}`, 'Pilih Semua Feedback untuk melihat feedback lainnya')
      : emptyState('fluent:comment-error-24-regular', sent ? 'Belum ada feedback yang Anda kirim' : 'Belum ada feedback untuk Anda',
        sent ? 'Feedback yang Anda kirim akan muncul di sini' : 'Feedback dari rekan kerja akan muncul di sini'));
}

// Pencarian gabungan nama/nomor pekerja (Desktop 1853): hasil muncul di popover di bawah kolom pencarian.
function cfSearchRender() {
  const q = $('#cfSearch').value.trim().toLowerCase();
  const pop = $('#cfResults');
  const open = !!q && !$('#cfSearch').disabled;
  pop.hidden = !open;
  $('#cfSearch').setAttribute('aria-expanded', open);
  if (!open) return;
  const hits = CF_PEOPLE.filter((p) => p.name.toLowerCase().includes(q) || p.nip.includes(q));
  pop.innerHTML = hits.map((p) => `
    <button type="button" class="cf-res" data-nip="${esc(p.nip)}">${cfAvatar(p.name)}
      <span><b>${esc(p.name)}</b><small>${esc(p.nip)} ${esc(p.title)}</small></span>
    </button>`).join('') || '<p class="muted cf-empty">Pekerja tidak ditemukan.</p>';
}
const cfCloseSearch = () => { $('#cfResults').hidden = true; $('#cfSearch').setAttribute('aria-expanded', false); };

$('#cfSearch').addEventListener('input', cfSearchRender);
$('#cfSearch').addEventListener('focus', cfSearchRender);
$('#cfSearchWrap').addEventListener('keydown', (e) => { if (e.key === 'Escape') { cfCloseSearch(); $('#cfSearch').focus(); } });
document.addEventListener('click', (e) => { if (!$('#cfSearchWrap').contains(e.target)) cfCloseSearch(); });
$('#cfResults').addEventListener('click', (e) => {
  const r = e.target.closest('[data-nip]');
  if (!r) return;
  cfPick = CF_PEOPLE.find((p) => p.nip === r.dataset.nip);
  $('#cfSearch').value = '';
  cfCloseSearch();
  cfRender();
  document.querySelector('.cf-grade:not(:disabled)')?.focus();
});

const cfReset = () => { cfPick = null; cfGrade = ''; $('#cfText').value = ''; };
// Hapus pekerja selalu minta konfirmasi (Desktop 1860); Ya mengosongkan pilihan & isi feedback.
$('#cfPicked').addEventListener('click', (e) => { if (e.target.closest('#cfDel')) $('#cfDelDlg').showModal(); });
$('#cfDelDlg form').addEventListener('submit', (e) => {
  if (e.submitter?.value !== 'yes') return;
  cfReset();
  cfRender();
  setTimeout(() => $('#cfSearch').focus()); // setelah dialog menutup & mengembalikan fokus
});

document.querySelector('.cf-grades').addEventListener('click', (e) => {
  const b = e.target.closest('.cf-grade');
  if (!b || b.disabled) return;
  cfGrade = b.dataset.grade;
  cfRender();
  $('#cfText').focus();
});
$('#cfText').addEventListener('input', cfSyncSend);
$('#cfSend').addEventListener('click', () => { if (cfReady()) $('#cfConfirmDlg').showModal(); });
$('#cfConfirmDlg form').addEventListener('submit', (e) => {
  if (e.submitter?.value !== 'yes' || !cfReady()) return;
  cfSent.unshift({ to: cfPick, grade: cfGrade, text: $('#cfText').value.trim(),
    date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) });
  cfReset();
  cfRender();
  setTimeout(() => $('#cfSentDlg').showModal()); // tunggu dialog konfirmasi tertutup dulu
});

$('#cfSeg').addEventListener('click', (e) => {
  const t = e.target.closest('[data-cf]');
  if (!t) return;
  cfView = t.dataset.cf;
  cfFilter = '';
  cfCloseSearch();
  cfRender();
});
$('#cfFilters').addEventListener('click', (e) => {
  const f = e.target.closest('[data-grade]');
  if (!f) return;
  cfFilter = f.dataset.grade;
  cfRender();
});

cfRender();
