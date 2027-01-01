// Login biometrik HP (WebAuthn). Wajah, sidik jari, atau PIN layar ditentukan oleh HP.
(async () => {
  const SIMPAN = 'kasir-biometrik';
  const PK = window.PublicKeyCredential;
  if (!PK || !(await PK.isUserVerifyingPlatformAuthenticatorAvailable())) return;
  const baca = () => { try { return JSON.parse(localStorage.getItem(SIMPAN)); } catch (e) { return null; } };
  const acak = () => crypto.getRandomValues(new Uint8Array(32));
  const keTeks = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const keByte = teks => Uint8Array.from(atob(teks), c => c.charCodeAt(0));
  const gerbang = $('#gerbang');

  $('#masuk').insertAdjacentHTML('afterend',
    '<button id="bio" type="button" style="margin-top:12px">🔓 Masuk dengan wajah / sidik jari</button>' +
    '<button id="lupa" type="button" style="margin-top:8px;font-size:13px;padding:6px">Matikan di HP ini</button>');
  const tampil = () => { const ada = !!baca(); $('#bio').hidden = !ada; $('#lupa').hidden = !ada; };
  tampil();

  $('#bio').onclick = async () => {
    const s = baca();
    try {
      await navigator.credentials.get({ publicKey: { challenge: acak(), userVerification: 'required', timeout: 60000,
        allowCredentials: [{ type: 'public-key', id: keByte(s.cred) }] } });
    } catch (e) {
      $('#salah').textContent = 'Verifikasi dibatalkan atau gagal. Bisa masuk dengan password.';
      return;
    }
    $('#uid').value = '#hp';
    $('#pw').value = s.kunci;
    masuk();
  };
  $('#lupa').onclick = () => { localStorage.removeItem(SIMPAN); tampil(); $('#salah').textContent = 'Login biometrik dimatikan di HP ini.'; };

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
          localStorage.setItem(SIMPAN, JSON.stringify({ cred: keTeks(cred.rawId), kunci: kunci, nama: nama }));
          $('#dlg').close(); toast('Login biometrik aktif');
        })
        .withFailureHandler(e => toast(e.message))
        .buatPerangkat(window.TOKEN);
    };
  }

  new MutationObserver(() => {
    if (gerbang.hidden) {
      const nama = $('#uid').value.trim();
      if (!baca() && matchMedia('(pointer: coarse)').matches) setTimeout(() => tawarkan(nama), 800);
    } else {
      if ($('#uid').value === '#hp') $('#uid').value = baca()?.nama || '';
      tampil();
    }
  }).observe(gerbang, { attributes: true, attributeFilter: ['hidden'] });
})();
