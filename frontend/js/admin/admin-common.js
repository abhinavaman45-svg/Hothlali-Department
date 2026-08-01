// ============================================
// Admin Common - Shared helpers for admin pages
// ============================================

/**
 * Initialize common admin page features:
 * - Admin guard (redirect non-admins to login)
 * - Sidebar user info
 * - Pending requests badge
 * - Mobile sidebar toggle
 */
function initAdminCommon() {
  auth.requireAdmin();

  const user = auth.getUser();

  // Sidebar user info
  const nameEl = document.getElementById('adminName');
  const avatarEl = document.getElementById('adminAvatar');
  if (nameEl && user) nameEl.textContent = user.name;
  if (avatarEl && user) avatarEl.textContent = getInitials(user.name || 'A');

  // Pending requests badge
  loadPendingBadge();

  // Mobile sidebar toggle
  const toggle = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  if (toggle && sidebar) {
    toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
    sidebar.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => sidebar.classList.remove('open'));
    });
  }
}

/**
 * Load pending request count into sidebar badge
 */
async function loadPendingBadge() {
  try {
    const requests = await api.get('/admin/requests?status=pending');
    const badge = document.getElementById('pendingBadge');
    if (badge) {
      if (requests && requests.length > 0) {
        badge.textContent = requests.length;
        badge.style.display = '';
      } else {
        badge.style.display = 'none';
      }
    }
  } catch (e) {
    // Badge is non-critical, ignore errors
  }
}

/**
 * Confirmation dialog for delete actions
 */
function confirmDelete(message) {
  return window.confirm(message || 'Are you sure you want to delete this?');
}

/**
 * Open a modal by id
 */
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add('active');
}

/**
 * Close a modal by id
 */
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('active');
}

/**
 * Loading spinner markup
 */
function spinnerHTML() {
  return `<div class="loading-spinner"><div class="spinner"></div></div>`;
}

// Init on DOM ready
document.addEventListener('DOMContentLoaded', initAdminCommon);
