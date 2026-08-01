// Join/Registration page logic
document.addEventListener('DOMContentLoaded', () => {
  // Redirect if already logged in
  if (auth.isLoggedIn()) {
    const user = auth.getUser();
    window.location.href = user.role === 'admin' ? '/admin/dashboard.html' : '/member/dashboard.html';
    return;
  }

  const form = document.getElementById('joinForm');
  const errorEl = document.getElementById('formError');
  const submitBtn = document.getElementById('submitBtn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.style.display = 'none';

    const name = document.getElementById('name').value.trim();
    const roomNumber = document.getElementById('roomNumber').value.trim();
    const branch = document.getElementById('branch').value.trim();
    const mobileNumber = document.getElementById('mobileNumber').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validation
    if (!name || !roomNumber || !branch || !mobileNumber || !password) {
      errorEl.textContent = 'All fields are required.';
      errorEl.style.display = 'block';
      return;
    }

    if (!/^\d{10}$/.test(mobileNumber)) {
      errorEl.textContent = 'Mobile number must be exactly 10 digits.';
      errorEl.style.display = 'block';
      return;
    }

    if (password.length < 6) {
      errorEl.textContent = 'Password must be at least 6 characters.';
      errorEl.style.display = 'block';
      return;
    }

    if (password !== confirmPassword) {
      errorEl.textContent = 'Passwords do not match.';
      errorEl.style.display = 'block';
      return;
    }

    // Submit
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      const result = await api.post('/auth/register', {
        name,
        roomNumber,
        branch,
        mobileNumber,
        password
      });

      // Show success state
      form.innerHTML = `
        <div class="empty-state" style="padding: var(--space-xl) 0;">
          <div class="empty-icon">🎉</div>
          <h3>Registration Submitted!</h3>
          <p>${result.message}</p>
          <a href="/" class="btn btn-primary mt-2">← Back to Home</a>
        </div>
      `;
    } catch (error) {
      errorEl.textContent = error.message;
      errorEl.style.display = 'block';
      submitBtn.disabled = false;
      submitBtn.textContent = '✨ Submit Registration';
    }
  });
});
