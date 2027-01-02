// Halaman login: warung mini 3D.
(() => {
  const gerbang = $('#gerbang');
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = 'html:root body #gerbang#gerbang';
  const gaya = document.createElement('style');
  gaya.textContent = `
${G}{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;align-content:safe center;gap:10px;padding:10px 18px 24px;overflow-y:auto;color:#3b2314;background:radial-gradient(120% 90% at 30% 20%,#fff6df,#efd9ac 70%,#dfbd85)}
${G}[hidden]{display:none}
${G} .tenda,${G} .lambang{display:none}
${G} .papan{width:100%;margin:0;padding:0;border:0;background:none;box-shadow:none;transform:none;text-align:center;text-shadow:none}
${G} h2{color:#7a2a16;text-shadow:none}
${G} #tempat{width:100%;height:min(44vh,360px);touch-action:pan-y;cursor:grab}
${G} .nota{width:min(340px,100%);margin:0;padding:20px 22px 26px;background:#fffdf6;color:#3b2314;border:0;border-radius:4px 4px 0 0;box-shadow:0 18px 34px #7a4a1c40;backdrop-filter:none;-webkit-backdrop-filter:none;
 -webkit-mask:linear-gradient(#000 0 0) top/100% calc(100% - 8px) no-repeat,conic-gradient(from -45deg at bottom,#0000,#000 1deg 90deg,#0000 91deg) bottom/16px 8px repeat-x}
${G} .nota :is(p,label,#salah){color:#5b3d26}
${G} .nota input:not([type=checkbox]){background:#fbf3df;color:#3b2314;border:1px solid #d9bd8a;border-radius:8px;box-shadow:none}
${G} .nota input[type=checkbox]{accent-color:#b8321f}
${G} .nota button{width:100%;background:#fffdf6;color:#14503a;border:1px solid #14503a;border-radius:8px;box-shadow:none}
${G} #masuk{background:#b8321f;color:#fff;border:0;padding:14px;box-shadow:0 4px 0 #7a1f12}
@media(min-width:900px){
${G}{grid-template-columns:3fr 2fr;align-items:center;align-content:center;padding:10px 40px}
${G} #tempat{height:min(86vh,620px)}
}`;
  document.head.append(gaya);
  const tempat = document.createElement('div');
  tempat.id = 'tempat';
  gerbang.querySelector('.papan').prepend(tempat);

  function mulai() {
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    R.domElement.style.display = 'block';
    tempat.append(R.domElement);
    const S = new THREE.Scene(), K = new THREE.PerspectiveCamera(36, 1, .1, 60), W = new THREE.Group();
    S.add(W, new THREE.AmbientLight(0xfff1d6, .7));
    const matahari = new THREE.DirectionalLight(0xffffff, .6); matahari.position.set(-4, 7, 8); S.add(matahari);
    const lampu = new THREE.PointLight(0xffb547, .9, 11); lampu.position.set(1.6, 3.4, 1.4); W.add(lampu);
    const M = (w, o) => new THREE.MeshStandardMaterial(Object.assign({ color: w, roughness: .7 }, o));
    const muncul = [], goyang = [];
    function taruh(geo, mat, x, y, z, induk = W) {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); induk.add(m); return m;
    }
    const kotak = (p, t, d, w, x, y, z, induk) => taruh(new THREE.BoxGeometry(p, t, d), M(w), x, y, z, induk);
    const tabung = (r, t, mat, x, y, z, induk) => taruh(new THREE.CylinderGeometry(r, r, t, 20), mat, x, y, z, induk);
    const barang = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); W.add(g); muncul.push(g); return g; };

    // Bangunan: lantai, dinding papan, tiang, meja
    tabung(4.6, .25, M(0xc99a5b), 0, -.15, 0);
    for (let i = 0; i < 12; i++) kotak(.48, 4.4, .15, i % 2 ? 0x8a5a2e : 0x9a6835, -2.75 + i * .5, 2.2, -1.3);
    [-3.15, 3.15].forEach(x => kotak(.22, 4.6, .22, 0x5e3a1c, x, 2.3, .6));
    kotak(6.2, 1.25, .9, 0x14503a, 0, .62, .6);
    kotak(6.5, .16, 1.15, 0xd9a55c, 0, 1.33, .6);
    for (let i = 0; i < 9; i++) kotak(.06, 1.1, .03, 0x0e3a2a, -2.8 + i * .7, .62, 1.07);

    // Tenda bergaris dengan rumbai
    const tenda = new THREE.Group(); W.add(tenda);
    for (let i = 0; i < 10; i++) {
      const w = i % 2 ? 0xfff3da : 0xc8361f, x = -3.15 + i * .7;
      const atap = kotak(.7, .09, 2.1, w, x, 4.45, .2, tenda); atap.rotation.x = .3;
      const rumbai = taruh(new THREE.CircleGeometry(.35, 20, Math.PI, Math.PI), M(w, { side: 2 }), x, 4.14, 1.22, tenda);
      goyang.push([rumbai, 'x', .12, i * .5]);
    }

    // Papan nama
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
    const g = c.getContext('2d'); g.fillStyle = '#14503a'; g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = '#f2c14e'; g.lineWidth = 10; g.strokeRect(16, 16, 992, 224);
    g.textAlign = 'center'; g.fillStyle = '#fff3d6'; g.font = 'bold 118px Georgia, serif'; g.fillText('WARUNG JERI', 512, 142);
    g.fillStyle = '#f2c14e'; g.font = 'italic 46px Georgia, serif'; g.fillText('sembako · jajanan · minuman', 512, 212);
    const papan = taruh(new THREE.BoxGeometry(4.6, 1.15, .16), [0, 0, 0, 0, 1, 0].map(depan => depan ? new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }) : M(0x5e3a1c)), 0, 5.35, .5);

    // Rak, toples, kardus, botol
    const warna = [0xe4572e, 0xf2c14e, 0x2e86ab, 0x6a994e, 0xd1495b, 0xf4a259];
    [2.15, 3.05].forEach((y, r) => {
      kotak(5.4, .1, .7, 0x5e3a1c, 0, y, -.9);
      for (let i = 0; i < 9; i++) {
        const b = barang(-2.4 + i * .6, y + .05, -.85), w = warna[(i + r * 2) % 6], jenis = (i + r) % 3;
        if (jenis === 0) { tabung(.22, .46, M(0xcfeaf0, { transparent: true, opacity: .55 }), 0, .23, 0, b); tabung(.17, .24, M(w), 0, .13, 0, b); tabung(.23, .08, M(0xc8361f), 0, .5, 0, b); }
        else if (jenis === 1) { kotak(.4, .56, .3, w, 0, .28, 0, b); kotak(.41, .14, .31, 0xfff3da, 0, .3, 0, b); }
        else { tabung(.14, .46, M(w, { roughness: .3 }), 0, .23, 0, b); tabung(.06, .18, M(w), 0, .55, 0, b); tabung(.075, .06, M(0xfff3da), 0, .66, 0, b); }
      }
    });
    // Renteng sachet yang bergoyang
    [-2.65, -2.15, 2.5].forEach((x, k) => {
      const tali = new THREE.Group(); tali.position.set(x, 4.15, .9); W.add(tali); goyang.push([tali, 'z', .07, k * 2]);
      for (let i = 0; i < 6; i++) { kotak(.3, .3, .05, warna[(i + k) % 6], 0, -.2 - i * .33, 0, tali); kotak(.18, .07, .06, 0xfff3da, 0, -.2 - i * .33, 0, tali); }
    });
    // Kaleng kerupuk, telur, teh hangat
    const kaleng = barang(-2.1, 1.41, .65);
    kotak(.95, .18, .7, 0x2e86ab, 0, .09, 0, kaleng); kotak(.95, .14, .7, 0x2e86ab, 0, .99, 0, kaleng);
    taruh(new THREE.BoxGeometry(.9, .74, .66), M(0xdff4ff, { transparent: true, opacity: .28 }), 0, .55, 0, kaleng);
    for (let i = 0; i < 9; i++) taruh(new THREE.TorusGeometry(.13, .05, 8, 16), M(0xffd9a0), -.25 + (i % 3) * .25, .3 + Math.floor(i / 3) * .22, (i % 2) * .12, kaleng).rotation.set(i, i * 2, 0);
    const telur = barang(1.9, 1.41, .7);
    kotak(1.05, .14, .65, 0xa9743f, 0, .07, 0, telur);
    for (let i = 0; i < 8; i++) taruh(new THREE.SphereGeometry(.12, 16, 12), M(0xf3d2ac), -.36 + (i % 4) * .24, .24, i < 4 ? -.14 : .14, telur).scale.y = 1.3;
    const teh = barang(.2, 1.41, .8);
    tabung(.17, .36, M(0xb5561d, { transparent: true, opacity: .85, roughness: .15 }), 0, .18, 0, teh);
    const uap = [...Array(6)].map(() => taruh(new THREE.SphereGeometry(.07, 10, 8), M(0xffffff, { transparent: true }), 0, .5, 0, teh));
    // Lampu bohlam
    const bohlam = new THREE.Group(); bohlam.position.set(1.6, 4.2, 1.1); W.add(bohlam); goyang.push([bohlam, 'z', .09, 1]);
    tabung(.015, .7, M(0x222222), 0, -.35, 0, bohlam);
    taruh(new THREE.SphereGeometry(.17, 20, 16), M(0xffe9a8, { emissive: 0xffb547, emissiveIntensity: 1 }), 0, -.82, 0, bohlam);

    let putar = 0, x0 = null, mx = 0, awal = 0, jalan = false, terakhir = 0, ukuran = '';
    function ukur() {
      const w = tempat.clientWidth, h = tempat.clientHeight;
      if (!w || ukuran === w + 'x' + h) return;
      ukuran = w + 'x' + h; R.setSize(w, h); K.aspect = w / h;
      const j = Math.max(1, 1.12 / K.aspect);
      K.position.set(0, 3.9, 12.2 * j); K.lookAt(0, 2.65, 0); K.updateProjectionMatrix();
    }
    const pegas = p => p <= 0 ? .001 : p >= 1 ? 1 : 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2);
    function bingkai(kini) {
      if (gerbang.hidden) { jalan = false; return; }
      requestAnimationFrame(bingkai);
      if (document.hidden || kini - terakhir < 33) return;
      terakhir = kini; awal = awal || kini; ukur();
      const t = diam ? 9 : (kini - awal) / 1000;
      muncul.forEach((b, i) => b.scale.setScalar(pegas(t * 1.6 - .5 - i * .07)));
      const jatuh = pegas(t * 1.2);
      tenda.position.y = (1 - jatuh) * 4; papan.position.y = 5.35 + (1 - pegas(t * 1.2 - .4)) * 4;
      if (!diam) {
        goyang.forEach(([o, sumbu, besar, fase]) => o.rotation[sumbu] = Math.sin(t * 1.8 + fase) * besar);
        uap.forEach((u, i) => { const p = (t * .35 + i / 6) % 1; u.position.set(Math.sin(p * 7 + i) * .08, .4 + p * .8, 0); u.scale.setScalar(.5 + p); u.material.opacity = .5 * (1 - p); });
        lampu.intensity = .9 + Math.sin(t * 7) * .04;
      }
      W.rotation.y = putar + mx * .22 + (diam ? 0 : Math.sin(t * .4) * .16);
      R.render(S, K);
    }
    const jalankan = () => { if (!jalan && !gerbang.hidden) { jalan = true; awal = 0; requestAnimationFrame(bingkai); } };
    tempat.addEventListener('pointerdown', e => x0 = e.clientX);
    gerbang.addEventListener('pointermove', e => {
      if (x0 !== null) { putar = Math.max(-.9, Math.min(.9, putar + (e.clientX - x0) * .008)); x0 = e.clientX; }
      else if (e.pointerType === 'mouse') mx = e.clientX / innerWidth - .5;
    });
    ['pointerup', 'pointercancel'].forEach(n => gerbang.addEventListener(n, () => x0 = null));
    new MutationObserver(jalankan).observe(gerbang, { attributes: true, attributeFilter: ['hidden'] });
    gerbang.querySelector('h2').hidden = true;
    jalankan();
  }

  const batal = () => tempat.remove();
  const coba = () => { try { mulai(); } catch (e) { batal(); } };
  if (window.THREE) return coba();
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload = coba; s.onerror = batal;
  document.head.append(s);
})();
