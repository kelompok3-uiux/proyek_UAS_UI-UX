// ============================================================
// Mini-Database Terpusat Klinik Pratama UFA Medika K3
// Semua halaman (Admin & Pasien) membaca dan mengubah data dari 1 titik ini.
// ============================================================

// Pola IIFE (() => { ... })() dipakai agar variabel KEYS & DEFAULTS bersifat privat
// dan yang bisa diakses dari luar hanya fungsi-fungsi yang di-return di bagian bawah.
const DB = (() => {
  // Nama kunci penyimpanan di localStorage browser (ibarat nama tabel di MySQL)
  const KEYS = {
    users: 'users_klinik',
    dokter: 'data_dokter',
    pasien: 'data_pasien',
    rekam_medis: 'rekamMedis',
    dashboard: 'data_dashboard'
  };

  // Data awal (dummy) terpusat — seragam di semua halaman
  const DEFAULTS = {
    users: [
      { nama: 'Administrator', username: 'admin', password: '123456', role: 'admin' },
      { nama: 'Arga Pratama', username: 'arga', password: '321', telp: '0812-9988-7766', role: 'pasien' }
    ],
    dokter: [
      { id: 'DR-001', nama: 'dr. Tirta Mandira H.', status: 'Aktif', hp: '0812-3456-7890', jadwal: 'Senin - Rabu' },
      { id: 'DR-002', nama: 'drg. Lestari Putri', status: 'Aktif', hp: '0857-8910-1112', jadwal: 'Selasa - Kamis' },
      { id: 'DR-003', nama: 'dr. Hendra Kusuma, M.KK', status: 'Cuti', hp: '0813-5566-7788', jadwal: "Senin - Jum'at" },
      { id: 'DR-004', nama: 'dr. Ahmad Fauzi', status: 'Aktif', hp: '0878-1122-3344', jadwal: 'Kamis - Sabtu' },
      { id: 'DR-005', nama: 'dr. Nadia Safitri', status: 'Cuti', hp: '0821-4455-6677', jadwal: 'Senin - Sabtu' }
    ],
    pasien: [
      { id: 'P-001', nama: 'Budi Santoso', jk: 'Laki-laki', hp: '0812-3344-5566', alamat: 'Jl. Margonda Raya No. 45, Depok' },
      { id: 'P-002', nama: 'Siti Aminah', jk: 'Perempuan', hp: '0856-7788-9900', alamat: 'Jl. Arif Rahman Hakim No. 12, Depok' },
      { id: 'P-003', nama: 'Agus Pratama', jk: 'Laki-laki', hp: '0813-2211-4433', alamat: 'Beji Timur, Kota Depok' },
      { id: 'P-004', nama: 'Arga Pratama', jk: 'Laki-laki', hp: '0812-9988-7766', alamat: 'Depok' }
    ],
    rekam_medis: [
      { id: 'RM-001', idPasien: 'P-001', nama: 'Budi Santoso', dokter: 'dr. Tirta Mandira H.', diagnosa: 'Demam dan flu', tanggal: '2026-12-01' },
      { id: 'RM-002', idPasien: 'P-002', nama: 'Siti Aminah', dokter: 'drg. Lestari Putri', diagnosa: 'Pemeriksaan gigi rutin', tanggal: '2026-12-03' },
      { id: 'RM-003', idPasien: 'P-003', nama: 'Agus Pratama', dokter: 'dr. Ahmad Fauzi', diagnosa: 'Gastritis ringan', tanggal: '2026-12-10' }
    ]
  };

  // Membuat salinan objek baru agar data asli di DEFAULTS tidak ikut berubah saat diedit
  function salin(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Menentukan huruf awalan nomor antrian berdasarkan poli (A=Umum, B=Gigi, C=K3)
  function kodePoli(poli) {
    if (poli === 'Poli Gigi') return 'B';
    if (poli === 'Pemeriksaan K3') return 'C';
    return 'A';
  }

  // Ambil seluruh isi tabel dari localStorage (seperti SELECT * FROM tabel).
  // Jika browser belum punya data, otomatis isi dengan data awal dari DEFAULTS.
  function get(tabel) {
    const key = KEYS[tabel];
    if (!key) return [];
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        // JSON.parse mengubah teks JSON dari localStorage kembali menjadi array/objek JS
        const parsed = JSON.parse(raw);
        // Pastikan akun demo admin & arga selalu ada meskipun browser sudah pernah menyimpan data lama
        if (tabel === 'users' && Array.isArray(parsed)) {
          let berubah = false;
          DEFAULTS.users.forEach(def => {
            if (!parsed.some(u => u.username.toLowerCase() === def.username)) {
              parsed.push(salin(def));
              berubah = true;
            }
          });
          if (berubah) localStorage.setItem(key, JSON.stringify(parsed));
        }
        return parsed;
      }
    } catch (e) { }

    const awal = salin(DEFAULTS[tabel] || []);
    // JSON.stringify mengubah array/objek JS menjadi teks agar bisa disimpan di localStorage
    localStorage.setItem(key, JSON.stringify(awal));
    return awal;
  }

  // Simpan seluruh isi tabel (seperti UPDATE tabel)
  function save(tabel, data) {
    const key = KEYS[tabel];
    if (!key) return;
    localStorage.setItem(key, JSON.stringify(data));
  }

  // Ambil data dashboard & antrian harian
  function getDashboard() {
    const hari = new Date().toDateString();
    let data = null;
    try {
      data = JSON.parse(localStorage.getItem(KEYS.dashboard));
    } catch (e) { }

    if (!data || typeof data !== 'object') {
      data = {
        tanggal: hari,
        total: 369,
        hariIni: 2,
        counter: { A: 2, B: 0, C: 0 },
        antrian: [
          { no: 'A1', nama: 'Budi Santoso', poli: 'Poli Umum', status: 'Periksa', hadir: true },
          { no: 'A2', nama: 'Siti Aminah', poli: 'Poli Umum', status: 'Menunggu', hadir: false }
        ]
      };
      localStorage.setItem(KEYS.dashboard, JSON.stringify(data));
    }

    // Jika tanggal sudah berganti hari, reset antrian harian & nomor urut kembali ke 0
    if (data.tanggal !== hari) {
      data.tanggal = hari;
      data.hariIni = 0;
      data.counter = { A: 0, B: 0, C: 0 };
      data.antrian = [];
      localStorage.setItem(KEYS.dashboard, JSON.stringify(data));
    }
    if (!data.counter) data.counter = { A: 0, B: 0, C: 0 };
    if (!Array.isArray(data.antrian)) data.antrian = [];
    return data;
  }

  function saveDashboard(data) {
    localStorage.setItem(KEYS.dashboard, JSON.stringify(data));
  }

  // Tambah antrian baru (dipakai baik oleh Admin di main.html maupun Pasien di dashboard-user.html)
  // Otomatis membuat nomor urut (A1, B1, C1) dan mendaftarkan nama ke tabel pasien jika belum ada.
  function tambahAntrian({ nama, poli, keluhan = '', telp = '-' }) {
    const dash = getDashboard();
    const kode = kodePoli(poli);
    // Counter menyimpan nomor terakhir per poli supaya nomor antrian tidak bentrok
    dash.counter[kode] = (dash.counter[kode] || 0) + 1;
    const no = kode + dash.counter[kode];

    const item = {
      no,
      nama,
      poli,
      keluhan,
      telp,
      status: 'Menunggu',
      hadir: false,
      waktuDaftar: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    dash.total = (dash.total || 0) + 1;
    dash.hariIni = (dash.hariIni || 0) + 1;
    dash.antrian.push(item);
    saveDashboard(dash);

    // Otomatis daftarkan ke tabel pasien jika belum ada
    const pasien = get('pasien');
    if (!pasien.some(p => p.nama.toLowerCase() === nama.toLowerCase())) {
      pasien.push({
        id: 'P-' + String(pasien.length + 1).padStart(3, '0'),
        nama,
        jk: '-',
        hp: telp || '-',
        alamat: '-'
      });
      save('pasien', pasien);
    }

    return item;
  }

  // Klaim tiket online pasien oleh admin (menandai pasien sudah datang di klinik).
  // Mengembalikan objek { ok: true/false, pesan } agar halaman pemanggil bisa menampilkan notif.
  function klaimTiket(nomor) {
    const kodeCari = String(nomor || '').trim().toUpperCase();
    if (!kodeCari) return { ok: false, pesan: 'Masukkan nomor tiket terlebih dahulu.' };

    const dash = getDashboard();
    const target = dash.antrian.find(p => p.no.toUpperCase() === kodeCari);
    if (!target) return { ok: false, pesan: `Tiket ${kodeCari} tidak ditemukan di antrian hari ini.` };
    if (target.hadir) return { ok: false, pesan: `Tiket ${kodeCari} (${target.nama}) sudah diklaim sebelumnya.` };

    target.hadir = true;
    target.status = 'Hadir';
    saveDashboard(dash);
    // Simpan status khusus per nomor tiket agar halaman pasien (dashboard-user.html) langsung tahu tiketnya sudah diklaim
    localStorage.setItem('status_antrian_' + target.no.toLowerCase(), 'hadir');
    return { ok: true, pesan: `Tiket ${target.no} atas nama ${target.nama} berhasil diklaim (Sudah Datang).`, data: target };
  }

  // Reset semua tabel kembali ke data dummy awal
  function reset() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
  }

  return {
    KEYS,
    kodePoli,
    get,
    save,
    getDashboard,
    saveDashboard,
    tambahAntrian,
    klaimTiket,
    reset
  };
})();
