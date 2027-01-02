// Tema warung 3D untuk seluruh aplikasi. Muat paling akhir.
(() => {
  document.getElementById('kaca')?.remove();
  const halus = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const B = 'html:root body';
  const gelap = '--bg:#1c130d;--card:#2a1d14;--ink:#f8ead0;--mut:#c4a98a;--line:#4a3424;--pri:#f08a5d;--on:#2a0e05';
  const gaya = document.createElement('style');
  gaya.textContent = `
html:root:root body{--bg:#f3e2bf;--card:#fffaf0;--ink:#33200f;--mut:#7d6244;--line:#e6cfa3;--pri:#b8321f;--on:#fff;--merah:#b8321f;--bad:#c0271a;background:var(--bg) radial-gradient(90% 60% at 60% 0%,#ffffff55,transparent) fixed}
html:root:root[data-theme=dark] body{${gelap}}
@media(prefers-color-scheme:dark){html:root:root:not([data-theme=light]) body{${gelap}}}
${B} #nav{background:repeating-linear-gradient(90deg,#0000 0 38px,#0000001f 38px 40px),linear-gradient(#6b4222,#432712);border:0;box-shadow:6px 0 18px #3b1f0a55}
${B} #nav b{color:#ffd36b;text-shadow:0 2px 0 #8a2a14,0 4px 0 #00000055}
${B} #nav button{color:#fbe8c6;background:none;border:0;border-radius:8px;transition:transform .18s}
${B} #nav button.on{background:linear-gradient(#d8432b,#a92a16);color:#fff;font-weight:800;box-shadow:0 4px 0 #6e190c}
${B} #top{background:var(--card);color:var(--ink);border:0;border-bottom:10px solid transparent;border-image:repeating-linear-gradient(90deg,#c8361f 0 28px,#fff3da 28px 56px) 10;box-shadow:0 6px 16px #5b351522}
${B} h1{font-family:'Alfa Slab One',Georgia,serif;font-weight:400;color:var(--pri);text-shadow:0 3px 0 #0000001c}
${B} :is(.c,.buku,.omzet,.rak .prod){background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:0 6px 0 var(--line),0 16px 26px #5b35151f;transform-style:preserve-3d;transition:transform .16s ease-out,box-shadow .16s}
${B} .omzet{border-top:8px solid #c8361f;overflow:hidden}
${B} .omzet .besar{background:linear-gradient(135deg,#14503a,#1f7a55);color:#fff}
${B} .omzet .besar :is(span,strong){color:#fff}
${B} :is(.kepala,.total){background:linear-gradient(#1a6647,#14503a);color:#fff}
${B} :is(button.p,.bayar,#fab,.chip .on,.cara .on,.lain .on){background:linear-gradient(#d8432b,#a92a16);color:#fff;border-color:transparent;box-shadow:0 4px 0 #6e190c}
${B} :is(button.p,.bayar):active{transform:translateY(4px);box-shadow:0 0 0 #6e190c}
${B} .tiang i{background:linear-gradient(90deg,#e4572e,#b8321f 60%,#7f1f10);border-radius:6px 6px 0 0;box-shadow:6px -2px 0 #7f1f1055}
${B} .legenda i{background:#d8432b!important}${B} .legenda span+span i{background:#2f9e62!important}
${B} #tiga2{height:clamp(280px,52vh,460px)}
@media(hover:hover){${B} #nav button:hover{transform:translateX(5px)}}
@keyframes berdiri{from{opacity:0;transform:perspective(900px) rotateX(-55deg) translateY(36px)}}
${B} #app.pindah>*{animation:berdiri .6s cubic-bezier(.2,.9,.3,1.15) backwards;transform-origin:50% 0}
${B} #app.pindah>*:nth-child(3){animation-delay:.08s}${B} #app.pindah>*:nth-child(4){animation-delay:.16s}${B} #app.pindah>*:nth-child(n+5){animation-delay:.24s}
@media(prefers-reduced-motion:reduce){${B} *{animation:none!important;transition:none!important}}`;
  document.head.append(gaya);

  // Kartu miring 3D mengikuti mouse.
  let miring = null;
  const lepas = () => { if (miring) miring.style.transform = ''; miring = null; };
  if (halus) document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const k = e.target.closest('#app :is(.buku, .c, .rak .prod, .omzet)');
    if (k !== miring) lepas();
    if (!k || k.querySelector('canvas, input, select, table')) return;
    const r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    const kuat = Math.min(9, 2600 / r.width);
    miring = k;
    k.style.transform = `perspective(900px) rotateY(${x * kuat}deg) rotateX(${-y * kuat}deg) translateZ(8px)`;
  }, { passive: true });

  // Angka ringkasan menghitung naik.
  function hitung(el) {
    const asli = el.textContent, n = +asli.replace(/[^0-9]/g, '');
    if (!n || asli.includes('-')) return;
    const rupiah = asli.startsWith('Rp'), mulai = performance.now();
    const langkah = kini => {
      const p = Math.min(1, (kini - mulai) / 800);
      if (p === 1) { el.textContent = asli; return; }
      el.textContent = (rupiah ? 'Rp' : '') + Math.round(n * (1 - Math.pow(1 - p, 3))).toLocaleString('id-ID');
      requestAnimationFrame(langkah);
    };
    requestAnimationFrame(langkah);
  }

  let halaman = '';
  const lama = render;
  render = function () {
    lama();
    if (!ready) return;
    const app = $('#app'), baru = view !== halaman;
    halaman = view;
    const panggung = app.querySelector('.tigad'), ringkas_ = app.querySelector('.omzet');
    if (panggung && ringkas_) ringkas_.before(panggung);
    app.classList.toggle('pindah', baru && halus);
    if (baru && halus) app.querySelectorAll('.omzet strong').forEach(hitung);
  };
  render();
})();
