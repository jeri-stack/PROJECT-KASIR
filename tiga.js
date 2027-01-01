// Panggung 3D beranimasi untuk Dashboard admin.
(() => {
  let R, S, K, panggung, kotak, muat, tanda = '', batang = [], koin = [], cincin, debu;
  let putar = -0.35, x0 = null, awal = 0, mulai = 0, terakhir = 0, terlihat = true, jalan = false;
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const warnaBayar = [0x2563eb, 0x22d3ee, 0xfbbf24, 0xa855f7, 0x10b981, 0xf43f5e, 0x94a3b8];
  const muatThree = () => window.THREE ? Promise.resolve() : muat || (muat = new Promise((ok, no) => {
    const t = document.createElement('script');
    t.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    t.onload = ok; t.onerror = () => { muat = null; t.remove(); no(); };
    document.head.append(t);
  }));
  const data = () => {
    const s = sales(), bayar = {};
    const hari = [...Array(7)].map((_, i) => {
      const d = new Date(); d.setDate(d.getDate() - 6 + i);
      const a = s.filter(t => day(t.at) == day(d));
      return [d.toLocaleString('id', { weekday: 'short' }), sum(a, t => t.total), sum(a, profit)];
    });
    s.filter(t => day(t.at).slice(0, 7) == day(Date.now()).slice(0, 7)).forEach(t => bayar[t.method] = (bayar[t.method] || 0) + t.total);
    return { hari: hari, bayar: Object.values(bayar) };
  };
  const bahan = (warna, o) => new THREE.MeshStandardMaterial(Object.assign({ color: warna, emissive: warna, emissiveIntensity: .3, metalness: .45, roughness: .25 }, o));
  function tulisan(teks, warna) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d'); g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillStyle = warna; g.fillText(teks, 128, 44);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    s.scale.set(2.2, .55, 1); return s;
  }
  // Baris atas: penjualan. Baris bawah berwarna: keuntungan.
  function nominal(jual, untung, warnaUntung, teks) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d'); g.textAlign = 'center'; g.font = 'bold 34px sans-serif';
    g.fillStyle = teks; g.fillText(jual, 128, 50); g.fillStyle = warnaUntung; g.fillText(untung || '0', 128, 96);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    s.scale.set(2.2, 1.1, 1); return s;
  }
  function susun(d, teks) {
    if (panggung) {
      S.remove(panggung);
      panggung.traverse(o => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
    }
    panggung = new THREE.Group(); S.add(panggung); batang = []; koin = [];
    const maks = Math.max(1, ...d.hari.map(x => x[1]), ...d.hari.map(x => Math.abs(x[2])));
    const alas = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.7, .3, 64), bahan(0x1d4ed8, { transparent: true, opacity: .28 }));
    alas.position.y = -.2; panggung.add(alas);
    d.hari.forEach(([nama, jual, untung], i) => {
      const x = (i - 3) * 1.45;
      [[jual, .6, 0x2563eb], [untung, -.6, 0x22d3ee]].forEach(([v, z, w]) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1, 24), bahan(v < 0 ? 0xef4444 : w));
        m.position.set(x, 0, z); m.userData = { hari: i, tinggi: Math.max(.06, Math.abs(v) / maks * 4) };
        panggung.add(m); batang.push(m);
      });
      const n = tulisan(nama, teks); n.position.set(x, -.65, 1.9); panggung.add(n);
      if (jual) {
        const t = nominal(ringkas(jual), (untung < 0 ? '' : '+') + (ringkas(untung) || '0'), untung < 0 ? '#ef4444' : '#16a34a', teks);
        t.position.set(x, Math.abs(jual) / maks * 4 + .65, .6); panggung.add(t);
        const c = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .09, 28), bahan(0xfbbf24, { metalness: .8 }));
        c.rotation.x = Math.PI / 2; c.position.set(x, Math.abs(jual) / maks * 4 + 1.55, .6);
        c.userData = { dasar: c.position.y, fase: i }; panggung.add(c); koin.push(c);
      }
    });
    cincin = new THREE.Group(); cincin.position.y = .05; cincin.rotation.x = -Math.PI / 2; panggung.add(cincin);
    const total = d.bayar.reduce((a, b) => a + b, 0); let sudut = 0;
    d.bayar.forEach((v, i) => {
      const busur = v / total * Math.PI * 2;
      const t = new THREE.Mesh(new THREE.TorusGeometry(6, .14, 12, 80, Math.max(.05, busur - .06)), bahan(warnaBayar[i % 7]));
      t.rotation.z = sudut; sudut += busur; cincin.add(t);
    });
    const titik = [];
    for (let i = 0; i < 140; i++) titik.push((Math.random() - .5) * 16, Math.random() * 7, (Math.random() - .5) * 10);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(titik, 3));
    debu = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x60a5fa, size: .09, transparent: true, opacity: .8 }));
    panggung.add(debu); mulai = performance.now();
  }
  function bingkai(kini) {
    if (!kotak || !kotak.isConnected) { jalan = false; return; }
    requestAnimationFrame(bingkai);
    if (document.hidden || !terlihat || kini - terakhir < 33) return;
    terakhir = kini;
    const t = (kini - mulai) / 1000;
    batang.forEach(m => {
      const p = diam ? 1 : Math.min(1, Math.max(0, t * 1.2 - m.userData.hari * .1));
      const h = Math.max(.01, m.userData.tinggi * (1 - Math.pow(1 - p, 3)));
      m.scale.y = h; m.position.y = h / 2;
    });
    if (!diam) {
      koin.forEach(c => { c.rotation.z += .07; c.position.y = c.userData.dasar + Math.sin(t * 2 + c.userData.fase) * .18; });
      cincin.rotation.z += .004; debu.rotation.y += .0025;
    }
    panggung.rotation.y = putar + (diam || x0 != null ? 0 : Math.sin(t * .35) * .22);
    R.render(S, K);
  }
  function ukur() {
    const w = kotak.clientWidth, h = kotak.clientHeight; if (!w) return;
    R.setSize(w, h); K.aspect = w / h;
    const j = Math.max(1, 1.8 / K.aspect);
    K.position.set(0, 7 * j, 12.5 * j); K.lookAt(0, 1.2, 0); K.updateProjectionMatrix();
  }
  async function pasang() {
    const el = $('#tiga2'); if (!el) return;
    try {
      await muatThree();
      if (!R) {
        R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
        S = new THREE.Scene(); K = new THREE.PerspectiveCamera(40, 2, .1, 100);
        S.add(new THREE.AmbientLight(0xffffff, .7));
        const l = new THREE.DirectionalLight(0xffffff, .9); l.position.set(5, 10, 7); S.add(l);
      }
    } catch (e) { el.innerHTML = '<p>Animasi 3D tidak bisa dimuat di perangkat ini.</p>'; return; }
    if ($('#tiga2') !== el) return;
    const d = data(), teks = getComputedStyle(document.body).getPropertyValue('--ink').trim() || '#0b1b45', baru = JSON.stringify([d, teks]);
    kotak = el; el.textContent = ''; el.append(R.domElement);
    if (baru !== tanda) { tanda = baru; susun(d, teks); }
    ukur();
    new IntersectionObserver(a => { if (a[0].target === kotak) terlihat = a[0].isIntersecting; }).observe(el);
    el.onpointerdown = e => { x0 = awal = e.clientX; el.setPointerCapture(e.pointerId); };
    el.onpointermove = e => { if (x0 != null) { putar += (e.clientX - x0) * .01; x0 = e.clientX; } };
    el.onpointercancel = () => x0 = null;
    el.onpointerup = e => {
      x0 = null; if (Math.abs(e.clientX - awal) > 6) return;
      const k = R.domElement.getBoundingClientRect(), sinar = new THREE.Raycaster();
      sinar.setFromCamera(new THREE.Vector2((e.clientX - k.left) / k.width * 2 - 1, -(e.clientY - k.top) / k.height * 2 + 1), K);
      const kena = sinar.intersectObjects(batang)[0]; if (kena) hariIniSaja(kena.object.userData.hari);
    };
    if (!jalan) { jalan = true; requestAnimationFrame(bingkai); }
  }
  const gaya = document.createElement('style');
  gaya.textContent = '#tiga2{height:400px;touch-action:pan-y;cursor:grab}#tiga2 canvas{display:block}#tiga2 p{text-align:center;padding-top:150px;color:var(--mut)}@media(max-width:899px){#tiga2{height:300px}}';
  document.head.append(gaya);
  const dasbor = V.Dashboard;
  V.Dashboard = () => dasbor().replace('id="tiga"', 'id="tiga2"').replace('Penjualan 7 hari (3D)', 'Panggung penjualan 3D')
    .replace('Geser untuk memutar, ketuk batang untuk rincian', 'Angka hijau: keuntungan. Cincin: cara bayar bulan ini. Ketuk batang untuk rincian.');
  const lama = render;
  render = function () { lama(); if (ready && !window.MODE_KASIR && view === 'Dashboard') pasang(); };
  addEventListener('resize', () => { if (R && kotak && kotak.isConnected) ukur(); });
  render();
})();
