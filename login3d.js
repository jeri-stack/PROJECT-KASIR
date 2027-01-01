// Animasi 3D halaman login.
(() => {
  const gerbang = $('#gerbang');
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gaya = document.createElement('style');
  gaya.textContent = '#gerbang .lambang text{font-size:30px;fill:#fff}' +
    '#latar3d{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}' +
    '#gerbang .papan,#gerbang .nota{position:relative;z-index:1}' +
    '#gerbang .nota{transition:transform .15s ease-out;animation:masukKartu .9s cubic-bezier(.2,.8,.2,1) backwards}' +
    '@keyframes masukKartu{from{opacity:0;transform:perspective(900px) rotateX(38deg) translateY(60px)}}' +
    '@media(max-width:899px){html:root body #gerbang .nota{backdrop-filter:none;-webkit-backdrop-filter:none}}';
  document.head.append(gaya);

  function mulai() {
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    R.domElement.id = 'latar3d';
    gerbang.prepend(R.domElement);
    const S = new THREE.Scene(), K = new THREE.PerspectiveCamera(45, 1, .1, 100);
    K.position.z = 12;
    S.add(new THREE.AmbientLight(0xffffff, .65));
    const l = new THREE.DirectionalLight(0xffffff, .9); l.position.set(4, 6, 8); S.add(l);
    const p = new THREE.PointLight(0x38bdf8, 1.4, 30); p.position.set(-5, 2, 5); S.add(p);
    const bahan = (w, o) => new THREE.MeshStandardMaterial(Object.assign({ color: w, emissive: w, emissiveIntensity: .25, metalness: .5, roughness: .25 }, o));
    const tebal = (bentuk, d) => new THREE.ExtrudeGeometry(bentuk, { depth: d, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 });

    // Lambang perisai berputar
    const lambang = new THREE.Group(); S.add(lambang);
    const perisai = new THREE.Shape();
    perisai.moveTo(0, 1); perisai.lineTo(.85, .65); perisai.lineTo(.85, -.05);
    perisai.quadraticCurveTo(.8, -.7, 0, -1.05); perisai.quadraticCurveTo(-.8, -.7, -.85, -.05);
    perisai.lineTo(-.85, .65); perisai.lineTo(0, 1);
    lambang.add(new THREE.Mesh(tebal(perisai, .25), bahan(0x1d4ed8)));
    const bintang = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .16 : .38;
      bintang[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r + .36);
    }
    const b = new THREE.Mesh(tebal(bintang, .1), bahan(0x7dd3fc)); b.position.z = .28; lambang.add(b);
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d'); g.font = 'bold 90px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('WJ', 128, 96);
    const huruf = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .58), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
    huruf.position.set(0, -.38, .34); lambang.add(huruf);
    const cincin = new THREE.Mesh(new THREE.TorusGeometry(1.45, .03, 8, 90), bahan(0x7dd3fc));
    S.add(cincin);

    // Koin dan kardus melayang
    const benda = [...Array(26)].map((_, i) => {
      const koin = i % 3;
      const m = new THREE.Mesh(koin ? new THREE.CylinderGeometry(.38, .38, .09, 32) : new THREE.BoxGeometry(.55, .55, .55),
        bahan(koin ? 0xfbbf24 : [0x38bdf8, 0x818cf8, 0xffffff][i % 9 / 3], { transparent: true, opacity: .85 }));
      m.userData = { x: (Math.random() - .5) * 2, y: Math.random() * 14 - 7, z: -Math.random() * 7 - .5, v: .006 + Math.random() * .012 };
      S.add(m); return m;
    });

    let mx = 0, my = 0, lebar = 1, jalan = false, terakhir = 0;
    const wadah = gerbang.querySelector('.lambang'), kartu = gerbang.querySelector('.nota');
    function ukur() {
      const w = innerWidth, h = innerHeight;
      R.setSize(w, h, false); K.aspect = w / h; K.updateProjectionMatrix();
      lebar = Math.tan(Math.PI / 8) * 12 * K.aspect;
    }
    // Lambang 3D menempati posisi gambar lambang lama.
    function tempatkan() {
      const k = wadah.getBoundingClientRect(), tinggi = Math.tan(Math.PI / 8) * 12;
      const x = ((k.left + k.width / 2) / innerWidth * 2 - 1) * lebar;
      const y = (1 - (k.top + k.height / 2) / innerHeight * 2) * tinggi;
      const s = k.height / innerHeight * tinggi * .95;
      lambang.position.set(x, y, 0); lambang.scale.setScalar(s);
      cincin.position.set(x, y, 0); cincin.scale.setScalar(s);
    }
    function bingkai(kini) {
      if (gerbang.hidden) { jalan = false; return; }
      requestAnimationFrame(bingkai);
      if (document.hidden || kini - terakhir < 33) return;
      terakhir = kini;
      const t = diam ? 0 : kini / 1000;
      tempatkan();
      lambang.rotation.y = Math.sin(t * 1.1) * .65 + mx * .3;
      lambang.rotation.x = my * .2;
      cincin.rotation.set(1.25 + Math.sin(t) * .25, t * .8, 0);
      benda.forEach((m, i) => {
        const u = m.userData;
        if (!diam) { u.y += u.v; if (u.y > 8) u.y = -8; m.rotation.x += .012; m.rotation.z += .008 + i * .0002; }
        m.position.set(u.x * lebar * (1 - u.z / 12) + mx * u.z * .15, u.y, u.z);
      });
      R.render(S, K);
    }
    const jalankan = () => { if (!jalan && !gerbang.hidden) { jalan = true; ukur(); requestAnimationFrame(bingkai); } };
    gerbang.addEventListener('pointermove', e => {
      mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
      if (!diam && e.pointerType === 'mouse') kartu.style.transform = `perspective(900px) rotateY(${mx * 7}deg) rotateX(${-my * 7}deg)`;
    });
    gerbang.addEventListener('pointerleave', () => kartu.style.transform = '');
    addEventListener('resize', ukur);
    new MutationObserver(jalankan).observe(gerbang, { attributes: true, attributeFilter: ['hidden'] });
    wadah.style.visibility = 'hidden';
    jalankan();
  }

  const coba = () => { try { mulai(); } catch (e) { const w = gerbang.querySelector('.lambang'); if (w) w.style.visibility = ''; } };
  if (window.THREE) return coba();
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload = coba;
  document.head.append(s);
})();
