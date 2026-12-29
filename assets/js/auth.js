// Ambil daftar akun dari localStorage (jika belum ada, buat akun default admin)
function getUsers() {
  const data = localStorage.getItem('users_klinik');
  if (!data) {
    const defaultUsers = [
      { nama: 'Administrator', username: 'admin', password: '123456' }
    ];
    localStorage.setItem('users_klinik', JSON.stringify(defaultUsers));
    return defaultUsers;
  }
  return JSON.parse(data);
}

const formRegister = document.getElementById('formRegister');
if (formRegister) {
  formRegister.addEventListener('submit', (e) => {
    e.preventDefault();

    const nama = document.getElementById('nama').value.trim();
    const username = document.getElementById('username').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const konfirmasi = document.getElementById('konfirmasi').value;
    const alertBox = document.getElementById('alertRegister');

    const users = getUsers();

    if (users.some(u => u.username.toLowerCase() === username)) {
      alertBox.className = 'alert alert-danger py-2 small';
      alertBox.textContent = 'Username sudah terdaftar, silakan pilih yang lain.';
      return;
    }

    if (password !== konfirmasi) {
      alertBox.className = 'alert alert-danger py-2 small';
      alertBox.textContent = 'Konfirmasi password tidak cocok!';
      return;
    }

    users.push({ nama, username, password });
    localStorage.setItem('users_klinik', JSON.stringify(users));

    alertBox.className = 'alert alert-success py-2 small';
    alertBox.textContent = 'Akun berhasil dibuat! Mengalihkan ke halaman login...';

    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
  });
}

const formLogin = document.getElementById('formLogin');
if (formLogin) {
  formLogin.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const alertError = document.getElementById('alertError');

    const users = getUsers();
    const userCocok = users.find(
      u => u.username.toLowerCase() === username && u.password === password);

    if (userCocok) {
      // Simpan status login
      localStorage.setItem('user_aktif', JSON.stringify(userCocok));
      alertError.classList.add('d-none');
      window.location.href = userCocok.username === 'admin' ? 'admin/dashboard.html' : 'dashboard-user.html';
    } else {
      alertError.classList.remove('d-none');
    }
  });
}