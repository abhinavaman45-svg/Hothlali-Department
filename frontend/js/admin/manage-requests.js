// ============================================
// Manage Registration Requests
// ============================================

let currentStatus = 'pending';

document.addEventListener('DOMContentLoaded', () => {
  // Filter tabs
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentStatus = tab.dataset.status;
      loadRequests();
    });
  });

  loadRequests();
});

async function loadRequests() {
  const container = document.getElementById('requestsList');
  container.innerHTML = spinnerHTML();

  try {
    const query = currentStatus ? `?status=${currentStatus}` : '';
    const requests = await api.get(`/admin/requests${query}`);

    if (!requests || requests.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📭</div>
          <h3>No ${currentStatus || ''} Requests</h3>
          <p>New registration requests will show up here.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = requests.map(request => `
      <div class="request-card" style="margin-bottom: var(--space-md);">
        <div class="avatar-circle">${getInitials(request.name)}</div>
        <div class="request-info">
          <h4>${request.name}</h4>
          <div class="request-details">
            <span>🚪 Room: ${request.roomNumber}</span>
            <span>🎓 Branch: ${request.branch}</span>
            <span>📱 ${request.mobileNumber}</span>
            <span>🕐 ${formatDate(request.createdAt)}</span>
            <span><span class="badge badge-${request.status}">${request.status}</span></span>
          </div>
        </div>
        <div class="request-actions">
          ${request.status === 'pending' ? `
            <button class="btn btn-success" onclick="approveRequest('${request._id}', this)">✓ Approve</button>
            <button class="btn btn-danger" onclick="rejectRequest('${request._id}', this)">✕ Reject</button>
          ` : ''}
        </div>
      </div>
    `).join('');
  } catch (error) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <h3>Could not load requests</h3>
        <p>${error.message}</p>
      </div>
    `;
  }
}

async function approveRequest(id, btn) {
  if (!confirmDelete('Approve this registration request?')) return;
  btn.disabled = true;
  try {
    const result = await api.put(`/admin/requests/${id}/approve`);
    toast.success(result.message);
    loadPendingBadge();
    loadRequests();
  } catch (error) {
    toast.error(error.message);
    btn.disabled = false;
  }
}

async function rejectRequest(id, btn) {
  if (!confirmDelete('Reject this registration request?')) return;
  btn.disabled = true;
  try {
    const result = await api.put(`/admin/requests/${id}/reject`);
    toast.success(result.message);
    loadRequests();
  } catch (error) {
    toast.error(error.message);
    btn.disabled = false;
  }
}
