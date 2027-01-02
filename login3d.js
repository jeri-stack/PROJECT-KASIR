// Halaman login: medali kuningan 3D.
(() => {
  const gerbang = $('#gerbang');
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&display=swap';
  const G = 'html:root body #gerbang#gerbang';
  const gaya = document.createElement('style');
  gaya.textContent = `
${G}{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;align-content:safe center;gap:8px;padding:24px 22px;background:#15201b;color:#efe8d8;overflow-y:auto}
${G}[hidden]{display:none}
${G} .tenda,${G} .lambang{display:none}
${G} .papan{margin:0;padding:0;text-align:center;background:none;text-shadow:none}
${G} #tempat{width:190px;height:190px;margin:0 auto}
${G} h2{font:600 46px/1.1 'Cormorant Garamond',Georgia,serif;letter-spacing:.01em;color:#efe8d8;text-shadow:none}
${G} .papan::after{content:'';display:block;width:46px;height:1px;background:#b8955a;margin:14px auto 0}
${G} .nota{width:min(320px,100%);margin:18px 0 0;padding:0;background:none;border:0;border-radius:0;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;color:#efe8d8}
${G} .nota :is(p,label){color:#b9c0b4;font-weight:400}
${G} #sapa{font:500 19px 'Cormorant Garamond',Georgia,serif;color:#efe8d8}
${G} .nota input:not([type=checkbox]){background:none;color:#fff;border:0;border-bottom:1px solid #4d5a51;border-radius:0;padding:10px 0;box-shadow:none;font-size:17px}
${G} .nota input:not([type=checkbox]):focus{border-bottom-color:#d6b77a}
${G} .nota input[type=checkbox]{accent-color:#b8955a}
${G} .nota input:-webkit-autofill{-webkit-text-fill-color:#fff;-webkit-box-shadow:0 0 0 40px #15201b inset}
${G} .nota button{width:100%;background:none;color:#d6b77a;border:1px solid #6d5b38;border-radius:3px;box-shadow:none;font-weight:600;letter-spacing:.02em}
${G} #masuk{background:#d6b77a;color:#15201b;border-color:#d6b77a;padding:14px}
${G} .nota button:hover{filter:brightness(1.1);transform:none;box-shadow:none}
#latar3d{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
@media(min-width:900px){
${G}{grid-template-columns:1fr 1fr;align-items:center;align-content:center;gap:0}
${G} .papan{justify-self:stretch;border-right:1px solid #34423a;padding:20px 0}
${G} #tempat{width:280px;height:280px}
${G} h2{font-size:60px}
${G} .nota{margin:0}
}`;
  document.head.append(font, gaya);
  const tempat = document.createElement('div');
  tempat.id = 'tempat';
  gerbang.querySelector('.papan').prepend(tempat);

  function muka() {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#b8955a'; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#7a5f30'; g.lineWidth = 5;
    [236, 176].forEach(r => { g.beginPath(); g.arc(256, 256, r, 0, Math.PI * 2); g.stroke(); });
    g.fillStyle = '#4a3819'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '600 150px "Cormorant Garamond", Georgia, serif'; g.fillText('WJ', 256, 266);
    g.font = '600 32px "Cormorant Garamond", Georgia, serif';
    const teks = 'WARUNG JERI  •  WARUNG JERI  •  ';
    [...teks].forEach((h, i) => {
      g.save(); g.translate(256, 256); g.rotate(i / teks.length * Math.PI * 2);
      g.fillText(h, 0, -206); g.restore();
    });
    return new THREE.CanvasTexture(c);
  }

  function mulai() {
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    R.setSize(280, 280, false);
    R.domElement.style.cssText = 'width:100%;height:100%;display:block';
    tempat.append(R.domElement);
    const S = new THREE.Scene(), K = new THREE.PerspectiveCamera(30, 1, .1, 50);
    K.position.z = 8;
    S.add(new THREE.AmbientLight(0xfff3dd, .55));
    const a = new THREE.DirectionalLight(0xffffff, .9); a.position.set(-4, 5, 6); S.add(a);
    const b = new THREE.DirectionalLight(0xffd99a, .6); b.position.set(5, -2, 3); S.add(b);
    const kilau = new THREE.PointLight(0xffffff, .7, 14); S.add(kilau);

    const medali = new THREE.Group(); S.add(medali);
    const logam = { color: 0xb8955a, metalness: .6, roughness: .34 };
    const sisi = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, .24, 96, 1, true), new THREE.MeshStandardMaterial(logam));
    sisi.rotation.x = Math.PI / 2; medali.add(sisi);
    const peta = muka();
    [1, -1].forEach(arah => {
      const wajah = new THREE.Mesh(new THREE.CircleGeometry(1.85, 96), new THREE.MeshStandardMaterial({ map: peta, metalness: .45, roughness: .42 }));
      wajah.position.z = .12 * arah; if (arah < 0) wajah.rotation.y = Math.PI; medali.add(wajah);
      const bibir = new THREE.Mesh(new THREE.TorusGeometry(1.85, .07, 16, 120), new THREE.MeshStandardMaterial(logam));
      bibir.position.z = .12 * arah; medali.add(bibir);
    });

    let mx = 0, my = 0, jalan = false, terakhir = 0;
    function bingkai(kini) {
      if (gerbang.hidden) { jalan = false; return; }
      requestAnimationFrame(bingkai);
      if (document.hidden || kini - terakhir < 33) return;
      terakhir = kini;
      const t = diam ? 0 : kini / 1000;
      medali.rotation.y = Math.sin(t * .55) * .6 + mx * .35;
      medali.rotation.x = Math.sin(t * .4) * .08 + my * .25;
      medali.position.y = Math.sin(t * .8) * .06;
      kilau.position.set(Math.sin(t * .7) * 4, 2, 3);
      R.render(S, K);
    }
    const jalankan = () => { if (!jalan && !gerbang.hidden) { jalan = true; requestAnimationFrame(bingkai); } };
    gerbang.addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
    new MutationObserver(jalankan).observe(gerbang, { attributes: true, attributeFilter: ['hidden'] });
    jalankan();
  }

  // Bila 3D gagal dimuat, ruang kosong medali dihilangkan.
  const batal = () => tempat.remove();
  const coba = () => (document.fonts ? document.fonts.load('600 150px "Cormorant Garamond"') : Promise.resolve()).catch(() => {}).then(mulai).catch(batal);
  if (window.THREE) return coba();
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload = coba; s.onerror = batal;
  document.head.append(s);
})();
