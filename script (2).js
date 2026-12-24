let products = [
            {
                id: 'GUP-001',
                name: 'Albino Koi Ear Red Tail',
                ageMonth: 3.2,
                stock: 12,
                price: 85000,
                rating: 4.9,
                reviewsCount: 28,
                image: 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=600&auto=format&fit=crop',
                desc: 'Albino Koi premium dengan corak warna merah menyala pada bagian dada dan ekor lebar.'
            },
            {
                id: 'GUP-002',
                name: 'Wild Koi Genetics Big Ear',
                ageMonth: 3.5,
                stock: 8,
                price: 65000,
                rating: 4.7,
                reviewsCount: 19,
                image: 'https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=600&auto=format&fit=crop',
                desc: 'Daya tahan tubuh sangat tinggi, cocok untuk pemula. Garis genetik liar yang stabil.'
            },
            {
                id: 'GUP-003',
                name: 'Blue Sky High Fin Pair',
                ageMonth: 2.5, // Not ready badge test
                stock: 15,
                price: 95000,
                rating: 4.8,
                reviewsCount: 14,
                image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop',
                desc: 'Warna biru langit menyala metalik. Fin atas tinggi menyerupai layar kapal.'
            },
            {
                id: 'GUP-004',
                name: 'HB Blue Ribbon Grade A',
                ageMonth: 3.0,
                stock: 6,
                price: 120000,
                rating: 5.0,
                reviewsCount: 32,
                image: 'https://images.unsplash.com/photo-1520301255226-bf5f144451c1?w=600&auto=format&fit=crop',
                desc: 'Half Black Blue dengan struktur sirip Ribbon panjang dan tebal. Kualitas kontes.'
            },
            {
                id: 'GUP-005',
                name: 'Dragon Tail Mosaic Big Ear',
                ageMonth: 4.0,
                stock: 10,
                price: 75000,
                rating: 4.6,
                reviewsCount: 9,
                image: 'https://images.unsplash.com/photo-1508873696983-2df515122519?w=600&auto=format&fit=crop',
                desc: 'Ekor motif sisik naga mosaic artistik. Perawatan mudah dan sangat aktif.'
            }
        ];

        // Orders Mock Data
        let orders = [
            {
                id: 'MGF-20261028-01',
                customerName: 'Ahmad Faisal',
                phone: '081299887766',
                address: 'Jl. Merdeka No. 45, Jakarta Selatan',
                city: 'Jakarta',
                items: [
                    { productId: 'GUP-001', name: 'Albino Koi Ear Red Tail', qty: 2, price: 85000 }
                ],
                subtotal: 170000,
                shippingFee: 18000,
                total: 188000,
                status: 'Dikirim', // 'Menunggu Verifikasi' | 'Diproses/Packing' | 'Dikirim' | 'Selesai'
                paymentMethod: 'QRIS',
                proofUploaded: true,
                courierResi: 'JNT-GUP-8839201',
                estimatedDays: '1-2 Hari',
                date: '2026-10-28 10:15'
            },
            {
                id: 'MGF-20261029-02',
                customerName: 'Budi Santoso',
                phone: '081234567890',
                address: 'Jl. Ir. H. Juanda No. 123, Coblong',
                city: 'Bandung',
                items: [
                    { productId: 'GUP-004', name: 'HB Blue Ribbon Grade A', qty: 1, price: 120000 }
                ],
                subtotal: 120000,
                shippingFee: 10000,
                total: 130000,
                status: 'Menunggu Verifikasi',
                paymentMethod: 'Bank BCA',
                proofUploaded: true,
                courierResi: '-',
                estimatedDays: '1 Hari',
                date: '2026-10-29 14:20'
            }
        ];

        // Warranty Claims Mock Data
        let claims = [
            {
                id: 'CLM-901',
                orderId: 'MGF-20261028-01',
                customerName: 'Ahmad Faisal',
                qtyDead: 1,
                type: 'Reship', // 'Reship' | 'Refund'
                reason: 'Ikan lemas dan mati di dalam kantong pas sampai karena kemasan bocor.',
                proofFile: 'bukti_unpacking_video.mp4',
                status: 'Menunggu Review', // 'Menunggu Review' | 'Disetujui' | 'Ditolak'
                date: '2026-10-29 09:00'
            }
        ];

        let cart = [], currentAdminTab = 'recap', selectedPaymentMethod = 'qris', isCheckoutStep = false;
let demoUserRole = null, salesChart = null, stockChart = null, toastTimer;
const $ = id => document.getElementById(id);
const rp = n => 'Rp ' + n.toLocaleString('id-ID');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = () => window.lucide && lucide.createIcons();
const find = id => products.find(p => p.id === id);
const FEES = {Bandung:[10000,'1 hari'],Jakarta:[18000,'1-2 hari'],Surabaya:[24000,'2 hari'],Medan:[45000,'3-4 hari']};
const STEPS = ['Menunggu Verifikasi','Diproses/Packing','Dikirim','Selesai'];
const pill = s => `<span class="pill ${['Selesai','Disetujui'].includes(s)?'ok':s==='Ditolak'?'no':s.startsWith('Menunggu')?'wait':''}">${s}</span>`;
const empty = t => `<div class="empty">${t}</div>`;
const subtotal = () => cart.reduce((a, i) => a + find(i.productId).price * i.qty, 0);

const guest = () => !demoUserRole;
function askLogin() { $('login-role').value = 'buyer'; openLoginModal(); }
function seeCollection() { if (guest()) return askLogin(); $('shop').scrollIntoView({behavior:'smooth'}); }
// Isi nomor WhatsApp toko: awali 62, tanpa 0, spasi, atau tanda +. Contoh format: 628xxxxxxxxxx
const WA_NUMBER = '6285122538463';
function chatWhatsApp() {
  if (!WA_NUMBER) return showToast('Nomor WhatsApp toko belum diisi', 'error');
  window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent('Halo Muche Guppy Farm, saya mau tanya soal guppy.'), '_blank', 'noopener');
}
function showToast(message, type = 'success') {
  $('toast-message').innerText = message;
  $('toast').className = type === 'error' ? 'error' : '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.add('hidden'), 3000);
}
function openLoginModal() { $('login-error').classList.add('hidden'); $('login-modal').classList.remove('hidden'); }
function closeLoginModal() { $('login-modal').classList.add('hidden'); }
function handleDemoLogin(e) {
  e.preventDefault();
  const role = $('login-role').value, email = $('login-email').value.trim().toLowerCase(), pw = $('login-password').value;
  const ok = (role === 'buyer' && email === 'pembeli@mucheguppy.com' && pw === 'pembeli123') ||
             (role === 'seller' && email === 'admin@mucheguppy.com' && pw === 'admin123');
  if (!ok) return $('login-error').classList.remove('hidden');
  demoUserRole = role; closeLoginModal(); document.body.classList.remove('guest'); e.target.reset();
  $('auth-trigger').textContent = 'Keluar'; $('auth-trigger').onclick = demoLogout;
  setRole(role); showToast('Berhasil masuk.');
}
function demoLogout() {
  demoUserRole = null; cart = []; updateCartCount(); document.body.classList.add('guest'); switchBuyerTab('catalog');
  $('auth-trigger').textContent = 'Masuk'; $('auth-trigger').onclick = openLoginModal;
  setRole('buyer'); showToast('Anda sudah keluar.');
}
function setRole(role) {
  if (role === 'seller' && demoUserRole !== 'seller') { $('login-role').value = 'seller'; return openLoginModal(); }
  const seller = role === 'seller';
  $('buyer-view').classList.toggle('hidden', seller);
  $('seller-view').classList.toggle('hidden', !seller);
  ['buyer-nav','mobile-buyer-nav','cart-btn','wa-btn'].forEach(id => $(id).classList.toggle('hidden', seller));
  if (seller) switchAdminTab(currentAdminTab);
}
function switchBuyerTab(tab) {
  if (guest() && tab !== 'catalog') return askLogin();
  ['catalog','orders','claim'].forEach(t => $('tab-' + t).classList.toggle('hidden', t !== tab));
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  if (tab === 'orders') renderBuyerOrders();
  if (tab === 'claim') populateClaimOrderOptions();
  window.scrollTo(0, 0);
}
function switchAdminTab(tab) {
  currentAdminTab = tab;
  ['recap','stock','orders','claims'].forEach(t => $('adm-tab-' + t).classList.toggle('hidden', t !== tab));
  document.querySelectorAll('[data-adm]').forEach(b => b.classList.toggle('on', b.dataset.adm === tab));
  renderAdminDashboard();
  if (tab === 'stock') renderAdminStockTable();
  if (tab === 'orders') renderAdminOrdersTable();
  if (tab === 'claims') renderAdminClaimsList();
}
function renderCatalog() {
  const q = $('catalog-search').value.toLowerCase(), r = $('catalog-ready-filter').value;
  const list = products.filter(p => p.name.toLowerCase().includes(q) &&
    (r === 'ALL' || (r === 'READY') === (p.ageMonth >= 3)));
  $('catalog-grid').innerHTML = list.map(p => `<article class="product">
    <div class="photo"><img src="${esc(p.image)}" alt="${esc(p.name)}">
      <span class="pill ${p.ageMonth >= 3 ? 'ok' : 'wait'}">${p.ageMonth >= 3 ? 'Siap jual' : 'Remaja'} · ${p.ageMonth} bln</span></div>
    <div class="body"><div class="row small muted"><span>★ ${p.rating} (${p.reviewsCount})</span></div>
      <h3>${esc(p.name)}</h3><p class="small muted">${esc(p.desc)}</p>
      <div class="row" style="margin-top:auto"><div><div class="price">${rp(p.price)}</div><div class="small muted">per pasang · stok ${p.stock}</div></div>
      <button class="btn sm" onclick="addToCart('${p.id}')"><i data-lucide="plus"></i>Keranjang</button></div></div></article>`).join('') || empty('Tidak ada guppy yang cocok.');
  icons();
}
function updateCartCount() { $('cart-badge').innerText = cart.reduce((a, i) => a + i.qty, 0); }
function addToCart(id) {
  if (guest()) return askLogin();
  const p = find(id), item = cart.find(i => i.productId === id);
  if (!p || (item ? item.qty : 0) >= p.stock) return showToast('Stok tidak mencukupi', 'error');
  item ? item.qty++ : cart.push({productId:id, qty:1});
  updateCartCount(); showToast(p.name + ' masuk keranjang');
}
function changeQty(id, d) {
  const item = cart.find(i => i.productId === id);
  if (item.qty + d > find(id).stock) return showToast('Melebihi stok tersedia', 'error');
  item.qty += d;
  if (item.qty <= 0) cart = cart.filter(i => i !== item);
  updateCartCount(); renderCartModalContent();
}
function removeFromCart(id) { cart = cart.filter(i => i.productId !== id); updateCartCount(); renderCartModalContent(); }
function toggleCartModal(show) {
  if (show && guest()) return askLogin();
  $('cart-modal').classList.toggle('hidden', !show);
  if (show) { isCheckoutStep = false; renderCartModalContent(); }
}
function renderCartModalContent() {
  const box = $('cart-items-container'), btn = $('cart-primary-btn');
  btn.classList.toggle('hidden', !cart.length);
  box.classList.toggle('hidden', isCheckoutStep && cart.length > 0);
  $('checkout-section').classList.toggle('hidden', !isCheckoutStep || !cart.length);
  box.innerHTML = cart.map(i => { const p = find(i.productId); return `<div class="line"><img src="${esc(p.image)}" alt="">
    <div style="flex:1"><b>${esc(p.name)}</b><div class="muted small">${rp(p.price)}</div>
    <button class="btn ghost sm" onclick="changeQty('${p.id}',-1)">−</button> <b>${i.qty}</b> <button class="btn ghost sm" onclick="changeQty('${p.id}',1)">+</button></div>
    <button class="icon" onclick="removeFromCart('${p.id}')" aria-label="Hapus"><i data-lucide="trash-2"></i></button></div>`; }).join('') || empty('Keranjang masih kosong.');
  btn.textContent = isCheckoutStep ? 'Konfirmasi & bayar' : 'Lanjut ke pembayaran';
  if (isCheckoutStep && cart.length) calculateShipping();
  icons();
}
function calculateShipping() {
  const city = $('cust-city').value, [fee, est] = FEES[city];
  $('summary-subtotal').innerText = rp(subtotal());
  $('summary-shipping').innerText = rp(fee);
  $('summary-total').innerText = rp(subtotal() + fee);
  $('weather-status-title').innerText = 'Estimasi tiba: ' + est;
  $('weather-status-desc').innerText = city === 'Medan' ? 'Simulasi cuaca: hujan deras di jalur luar pulau, oksigen dipertebal.' : 'Simulasi cuaca: pengiriman normal.';
  selectPayment(selectedPaymentMethod);
}
function selectPayment(m) {
  selectedPaymentMethod = m;
  ['qris','bca','gopay'].forEach(k => $('pay-' + k).classList.toggle('on', k === m));
  $('payment-instruction-box').innerHTML = m === 'qris'
    ? '<b>QRIS (contoh)</b><br><img alt="QR contoh" width="130" height="130" src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MUCHEGUPPY">'
    : m === 'bca' ? '<b>BCA 8820-1928-3301</b><br>a.n. Muche Guppy Farm Official (contoh, jangan ditransfer)'
    : '<b>GoPay 0812-3456-7890</b><br>a.n. Arief Muche Guppy (contoh, jangan ditransfer)';
}
function proceedToCheckout() {
  if (!isCheckoutStep) { isCheckoutStep = true; return renderCartModalContent(); }
  const name = $('cust-name').value.trim(), phone = $('cust-phone').value.trim(), address = $('cust-address').value.trim(), city = $('cust-city').value;
  if (!name || !phone || !address) return showToast('Lengkapi data pengiriman', 'error');
  const sub = subtotal(), [fee, est] = FEES[city];
  orders.unshift({
    id:`MGF-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${orders.length + 1}`,
    customerName:name, phone, address, city,
    items:cart.map(i => { const p = find(i.productId); p.stock -= i.qty; return {productId:p.id, name:p.name, qty:i.qty, price:p.price}; }),
    subtotal:sub, shippingFee:fee, total:sub + fee, status:STEPS[0], paymentMethod:selectedPaymentMethod.toUpperCase(),
    proofUploaded:true, courierResi:'-', estimatedDays:est, date:new Date().toLocaleString('id-ID')
  });
  cart = []; updateCartCount(); toggleCartModal(false); renderCatalog(); switchBuyerTab('orders');
  showToast('Pesanan dibuat, menunggu verifikasi.');
}
function renderBuyerOrders() {
  $('buyer-orders-list').innerHTML = orders.map(o => `<div class="panel">
    <div class="row"><div><b>${o.id}</b><div class="small muted">${o.date}</div></div>${pill(o.status)}</div>
    <div class="steps">${['Verifikasi','Packing','Dikirim','Selesai'].map((s, i) => `<div class="${i <= STEPS.indexOf(o.status) ? 'done' : ''}">${s}</div>`).join('')}</div>
    ${o.items.map(i => `<div class="row"><span>${esc(i.name)} ×${i.qty}</span><span>${rp(i.price * i.qty)}</span></div>`).join('')}
    <div class="row" style="margin-top:12px"><div class="small muted">Resi: ${o.courierResi} · Estimasi ${o.estimatedDays}<br>${esc(o.city)} (${esc(o.address)})</div><div class="price">${rp(o.total)}</div></div></div>`).join('') || empty('Belum ada pesanan.');
}
function populateClaimOrderOptions() {
  $('claim-order-id').innerHTML = '<option value="">Pilih pesanan</option>' + orders.map(o => `<option value="${o.id}">${o.id} - ${esc(o.customerName)}</option>`).join('');
}
function submitClaim(e) {
  e.preventDefault();
  const order = orders.find(o => o.id === $('claim-order-id').value), file = $('claim-file-input').files[0];
  claims.unshift({
    id:`CLM-${Math.floor(100 + Math.random() * 900)}`, orderId:order.id, customerName:order.customerName,
    qtyDead:parseInt($('claim-qty').value), type:document.querySelector('[name=claim-type]:checked').value,
    reason:$('claim-reason').value, proofFile:file ? file.name : '-', status:'Menunggu Review', date:new Date().toLocaleString('id-ID')
  });
  $('claim-form').reset(); switchBuyerTab('orders'); showToast('Klaim terkirim.');
}
function renderAdminDashboard() {
  $('stat-revenue').innerText = rp(orders.filter(o => o.status !== STEPS[0]).reduce((a, o) => a + o.total, 0));
  $('stat-orders-count').innerText = orders.filter(o => o.status === 'Selesai').length;
  $('stat-ready-fish').innerText = products.filter(p => p.ageMonth >= 3).reduce((a, p) => a + p.stock, 0) + ' pasang';
  $('stat-claims-approved').innerText = claims.filter(c => c.status === 'Disetujui').length;
  $('pending-orders-count').innerText = orders.filter(o => o.status === STEPS[0]).length;
  $('pending-claims-count').innerText = claims.filter(c => c.status === 'Menunggu Review').length;
  if (currentAdminTab === 'recap' && window.Chart) initCharts();
}
function initCharts() {
  salesChart?.destroy(); stockChart?.destroy();
  Chart.defaults.color = '#a5b2c4'; Chart.defaults.borderColor = 'rgba(255,255,255,.08)';
  const opts = () => ({responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'bottom'}}});
  salesChart = new Chart($('salesChart'), {type:'line', options:opts(), data:{labels:['Minggu 1','Minggu 2','Minggu 3','Minggu 4'], datasets:[
    {label:'Albino Koi', data:[12,19,15,25], borderColor:'#2b83ff', backgroundColor:'#2b83ff', tension:.4},
    {label:'HB Blue', data:[8,11,18,20], borderColor:'#d0e4ff', backgroundColor:'#d0e4ff', tension:.4}]}});
  const by = {};
  products.forEach(p => by[p.name] = (by[p.name] || 0) + p.stock);
  stockChart = new Chart($('stockChart'), {type:'doughnut', options:opts(), data:{labels:Object.keys(by), datasets:[{data:Object.values(by), backgroundColor:['#0f6aea','#0e418b','#7ab1ff','#d0e4ff','#839fc4']}]}});
}
function renderAdminStockTable() {
  $('admin-stock-tbody').innerHTML = products.map(p => `<tr><td><div class="row" style="justify-content:flex-start"><img src="${esc(p.image)}" alt=""><div><b>${esc(p.name)}</b></div></div></td>
    <td>${p.ageMonth} bln</td><td><span class="pill ${p.ageMonth >= 3 ? 'ok' : 'wait'}">${p.ageMonth >= 3 ? 'Siap jual' : 'Pembesaran'}</span></td><td>${p.stock} pasang</td><td>${rp(p.price)}</td>
    <td><button class="icon" onclick="deleteFish('${p.id}')" aria-label="Hapus"><i data-lucide="trash-2"></i></button></td></tr>`).join('');
  icons();
}
function openAddFishModal() { $('add-fish-modal').classList.remove('hidden'); }
function closeAddFishModal() { $('add-fish-modal').classList.add('hidden'); }
// foto dikecilkan agar muat di penyimpanan browser
async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file), img = new Image();
  img.src = url; await img.decode();
  const k = Math.min(1, 600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = img.width * k; c.height = img.height * k;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL('image/jpeg', 0.8);
}
function saveProducts() {
  try { localStorage.setItem('muche-products', JSON.stringify(products)); return true; } catch { return false; }
}
try { const saved = JSON.parse(localStorage.getItem('muche-products')); if (Array.isArray(saved)) products = saved; } catch {}
async function saveNewFish(e) {
  e.preventDefault();
  let photo;
  try { photo = await shrinkPhoto($('new-fish-image').files[0]); }
  catch { showToast('Foto tidak bisa dibaca, pilih foto lain.'); return; }
  products.push({id:`GUP-${Date.now()}`, name:$('new-fish-name').value,
    ageMonth:parseFloat($('new-fish-age').value), stock:parseInt($('new-fish-stock').value), price:parseInt($('new-fish-price').value),
    rating:5, reviewsCount:1, image:photo, desc:'Batch ternak terbaru dari indukan terpilih.'});
  $('new-fish-image').value = '';
  closeAddFishModal(); renderAdminStockTable(); renderCatalog(); showToast(saveProducts() ? 'Batch ditambahkan.' : 'Batch ditambahkan, tapi penyimpanan penuh.');
}
function deleteFish(id) {
  products = products.filter(p => p.id !== id); cart = cart.filter(i => i.productId !== id);
  updateCartCount(); renderAdminStockTable(); renderCatalog(); saveProducts(); showToast('Produk dihapus.');
}
function renderAdminOrdersTable() {
  const next = ['Verifikasi','Kirim + resi','Tandai selesai'];
  $('admin-orders-tbody').innerHTML = orders.map(o => { const i = STEPS.indexOf(o.status); return `<tr><td><b>${o.id}</b></td>
    <td>${esc(o.customerName)}<div class="small muted">${esc(o.phone)}</div></td><td>${o.items.map(x => `${esc(x.name)} ×${x.qty}`).join('<br>')}</td>
    <td>${rp(o.total)}<div class="small muted">${o.paymentMethod}</div></td><td>${pill(o.status)}</td>
    <td>${next[i] ? `<button class="btn sm" onclick="updateOrderStatus('${o.id}','${STEPS[i+1]}')">${next[i]}</button>` : '—'}</td></tr>`; }).join('');
}
function updateOrderStatus(id, status) {
  const o = orders.find(x => x.id === id);
  o.status = status;
  if (status === 'Dikirim') o.courierResi = `JNT-GUP-${Math.floor(1000000 + Math.random() * 9000000)}`;
  renderAdminOrdersTable(); renderAdminDashboard(); showToast(`${id}: ${status}`);
}
function renderAdminClaimsList() {
  $('admin-claims-list').innerHTML = claims.map(c => `<div class="panel stack"><div class="row"><b>${c.id} · ${c.orderId} (${esc(c.customerName)})</b>${pill(c.status)}</div>
    <div>${c.qtyDead} ekor mati · minta ${c.type === 'Refund' ? 'refund' : 'kirim ulang'}<br><span class="muted">${esc(c.reason)}</span><br><span class="small muted">Bukti: ${esc(c.proofFile)}</span></div>
    ${c.status === 'Menunggu Review' ? `<div><button class="btn sm" onclick="processClaim('${c.id}','Disetujui')">Setujui</button> <button class="btn ghost sm" onclick="processClaim('${c.id}','Ditolak')">Tolak</button></div>` : ''}</div>`).join('') || empty('Tidak ada klaim.');
}
function processClaim(id, status) {
  claims.find(c => c.id === id).status = status;
  renderAdminClaimsList(); renderAdminDashboard(); showToast(`Klaim ${id} ${status.toLowerCase()}.`);
}
window.addEventListener('DOMContentLoaded', () => { renderCatalog(); updateCartCount(); renderBuyerOrders(); populateClaimOrderOptions(); renderAdminDashboard(); icons(); });

(() => {
  const hero = document.querySelector('.hero'), pond = document.createElement('div');
  pond.className = 'pond'; pond.setAttribute('aria-hidden','true'); hero.appendChild(pond);
  const rand = (a,b) => a + Math.random() * (b - a);
  for (let i = 0; i < 28; i++) {
    const b = document.createElement('span'), d = rand(6,26), t = rand(6,13);
    b.className = 'bubble';
    b.style.cssText = `left:${rand(2,95)}%;width:${d}px;height:${d}px;animation-duration:${t}s;animation-delay:-${rand(0,t)}s`;
    pond.appendChild(b);
  }
})();
