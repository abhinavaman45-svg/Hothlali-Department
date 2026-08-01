// ============================================
// Member Dashboard - Profile & quick links
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
  // Guard: must be logged in
  if (!auth.requireAuth()) return;

  // Redirect admins to their dashboard
  if (auth.isAdmin()) {
    window.location.href = '/admin/dashboard.html';
    return;
  }

  // Load current member profile
  try {
    const me = await api.get('/auth/me');

    document.getElementById('memberName').textContent = me.name || 'Member';
    document.getElementById('profileName').textContent = me.name || '—';
    document.getElementById('profileRoom').textContent = me.roomNumber || '—';
    document.getElementById('profileBranch').textContent = me.branch || '—';
    document.getElementById('profileMobile').textContent = me.mobileNumber || '—';

    const statusEl = document.getElementById('profileStatus');
    if (me.isApproved) {
      statusEl.textContent = 'Active';
      statusEl.className = 'badge badge-active';
      document.getElementById('memberBadgeText').textContent = 'Approved Member • Hothlali Department';
    } else {
      statusEl.textContent = 'Pending Approval';
      statusEl.className = 'badge badge-pending';
      document.getElementById('memberBadgeText').textContent = 'Pending Approval • Hothlali Department';
    }

    document.getElementById('profileJoined').textContent = me.createdAt ? formatDate(me.createdAt) : '—';
  } catch (error) {
    toast.error(error.message);
  }
});
