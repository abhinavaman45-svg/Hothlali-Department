// Login page logic

// Redirect if already logged in
if (auth.isLoggedIn()) {
  const user = auth.getUser();
  window.location.href = user.role === 'admin' ? '/admin/dashboard.html' : '/member/dashboard.html';
}

// Tab switching
function switchTab(tab) {
  const memberForm = document.getElementById('memberLoginForm');
  const adminForm = document.getElementById('adminLoginForm');
  const memberTab = document.getElementById('memberTab');
  const adminTab = document.getElementById('adminTab');

  if (tab === 'member') {
    memberForm.style.display = 'block';
    adminForm.style.display = 'none';
    memberTab.className = 'btn btn-primary';
    adminTab.className = 'btn btn-secondary';
  } else {
    memberForm.style.display = 'none';
    adminForm.style.display = 'block';
    memberTab.className = 'btn btn-secondary';
    adminTab.className = 'btn btn-primary';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Member login form
  document.getElementById('memberLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('memberError');
    const btn = document.getElementById('memberLoginBtn');
    errorEl.style.display = 'none';

    const mobileNumber = document.getElementById('memberMobile').value.trim();
    const password = document.getElementById('memberPassword').value;

    if (!mobileNumber || !password) {
      errorEl.textContent = 'All fields are required.';
      errorEl.style.display = 'block';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Logging in...';

    try {
      const result = await api.post('/auth/login', { mobileNumber, password });
      auth.saveAuth(result.token, result.user);
      window.location.href = '/member/dashboard.html';
    } catch (error) {
      errorEl.textContent = error.message;
      errorEl.style.display = 'block';
      btn.disabled = false;
      btn.textContent = 'Login as Member';
    }
  });

  // Admin login form
  document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('adminError');
    const btn = document.getElementById('adminLoginBtn');
    errorEl.style.display = 'none';

    const username = document.getElementById('adminUsername').value.trim();
    const password = document.getElementById('adminPassword').value;

    if (!username || !password) {
      errorEl.textContent = 'All fields are required.';
      errorEl.style.display = 'block';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Logging in...';

    try {
      const result = await api.post('/auth/login', { username, password });
      auth.saveAuth(result.token, result.user);
      window.location.href = '/admin/dashboard.html';
    } catch (error) {
      errorEl.textContent = error.message;
      errorEl.style.display = 'block';
      btn.disabled = false;
      btn.textContent = 'Login as Admin';
    }
  });
});
