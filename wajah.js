// Login biometrik HP (WebAuthn). Wajah, sidik jari, atau PIN layar ditentukan oleh HP.
(async () => {
  const SIMPAN = 'kasir-biometrik';
  const PK = window.PublicKeyCredential;
  if (!PK || !(await PK.isUserVerifyingPlatformAuthenticatorAvailable())) return;
  // Satu kunci untuk tiap akun. Data lama (satu akun saja) ikut dipindahkan.
  const baca = () => { try { const x = JSON.parse(localStorage.getItem(SIMPAN)) || {}; return x.kunci ? { [x.nama.toLowerCase()]: x } : x; } catch (e) { return {}; } };
  const tulisSimpan = x => localStorage.setItem(SIMPAN, JSON.stringify(x));
  let terakhir = '';
  const acak = () => crypto.getRandomValues(new Uint8Array(32));
  const keTeks = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const keByte = teks => Uint8Array.from(atob(teks), c => c.charCodeAt(0));
  const gerbang = $('#gerbang');

  $('#masuk').insertAdjacentHTML('afterend', '<div id="bio"></div>');
  function tampil() {
    const semua = baca(), kotak = $('#bio');
    kotak.innerHTML = Object.keys(semua).map(n =>
      '<button type="button" data-bio="' + E(n) + '" style="margin-top:12px">🔓 Sidik jari / wajah: ' + E(n) + '</button>').join('') +
      (Object.keys(semua).length ? '<button type="button" data-lupa="1" style="margin-top:12px;font-size:13px;padding:6px">Matikan di HP ini</button>' : '');
  }
  tampil();

  $('#bio').onclick = async e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.lupa) { localStorage.removeItem(SIMPAN); tampil(); $('#salah').textContent = 'Login biometrik dimatikan di HP ini.'; return; }
    const s = baca()[b.dataset.bio];
    try {
      await navigator.credentials.get({ publicKey: { challenge: acak(), userVerification: 'required', timeout: 60000,
        allowCredentials: [{ type: 'public-key', id: keByte(s.cred) }] } });
    } catch (x) {
      $('#salah').textContent = 'Verifikasi dibatalkan atau gagal. Bisa masuk dengan password.';
      return;
    }
    terakhir = b.dataset.bio;
    $('#uid').value = '#hp';
    $('#pw').value = s.kunci;
    masuk();
  };

  function tawarkan(nama) {
    open('<h2>Aktifkan login cepat?</h2><p>Lain kali bisa masuk dengan verifikasi HP ini. Aktifkan hanya di HP Anda sendiri.</p>' +
      '<button id="aktif" class="p" type="button">Aktifkan</button>');
    $('#aktif').onclick = async () => {
      let cred;
      try {
        cred = await navigator.credentials.create({ publicKey: { challenge: acak(), rp: { name: 'Warung Jeri' },
          user: { id: acak(), name: nama, displayName: nama },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' }, timeout: 60000 } });
      } catch (e) { toast('Tidak jadi diaktifkan'); return; }
      google.script.run
        .withSuccessHandler(kunci => {
          tulisSimpan({ ...baca(), [nama]: { cred: keTeks(cred.rawId), kunci: kunci, nama: nama } });
          $('#dlg').close(); toast('Login biometrik aktif');
        })
        .withFailureHandler(e => toast(e.message))
        .buatPerangkat(window.TOKEN);
    };
  }

  new MutationObserver(() => {
    if (gerbang.hidden) {
      const nama = $('#uid').value.trim().toLowerCase();
      if (nama !== '#hp' && !baca()[nama] && matchMedia('(pointer: coarse)').matches) setTimeout(() => tawarkan(nama), 800);
    } else {
      if ($('#uid').value === '#hp') $('#uid').value = terakhir;
      tampil();
    }
  }).observe(gerbang, { attributes: true, attributeFilter: ['hidden'] });
})();
