// ============================================
// Admin Dashboard - Stats, recent requests
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
  const user = auth.getUser();
  if (user) {
    document.getElementById('welcomeName').textContent = user.name;
  }

  try {
    // Load stats in parallel
    const [requests, members, events, memories, rules, home] = await Promise.all([
      api.get('/admin/requests?status=pending'),
      api.get('/members'),
      api.get('/events'),
      api.get('/memories'),
      api.get('/rules'),
      api.get('/home')
    ]);

    document.getElementById('statRequests').textContent = requests ? requests.length : 0;
    document.getElementById('statMembers').textContent = members ? members.length : 0;
    document.getElementById('statEvents').textContent = events ? events.length : 0;
    document.getElementById('statMemories').textContent = memories ? memories.length : 0;
    document.getElementById('statRules').textContent = rules ? rules.length : 0;
    document.getElementById('statHome').textContent = home ? home.length : 0;
  } catch (error) {
    toast.error('Could not load dashboard stats.');
  }

  // Load recent pending requests
  loadRecentRequests();
});

async function loadRecentRequests() {
  const container = document.getElementById('recentRequests');
  try {
    const requests = await api.get('/admin/requests?status=pending');

    if (!requests || requests.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">✅</div>
          <h3>No Pending Requests</h3>
          <p>New registration requests will appear here.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = requests.slice(0, 5).map(request => `
      <div class="request-list-item">
        <div class="avatar-circle">${getInitials(request.name)}</div>
        <div class="request-info">
          <h4>${request.name}</h4>
          <div class="request-details">
            <span>🚪 Room ${request.roomNumber}</span>
            <span>🎓 ${request.branch}</span>
            <span>📱 ${request.mobileNumber}</span>
          </div>
        </div>
        <div class="request-actions">
          <button class="btn btn-success btn-sm" onclick="quickApprove('${request._id}', this)">Approve</button>
          <button class="btn btn-danger btn-sm" onclick="quickReject('${request._id}', this)">Reject</button>
        </div>
      </div>
    `).join('');

    if (requests.length > 5) {
      container.innerHTML += `
        <div class="text-center" style="margin-top: var(--space-md);">
          <a href="/admin/manage-requests.html" class="btn btn-outline btn-sm">View all ${requests.length} requests</a>
        </div>
      `;
    }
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

async function quickApprove(id, btn) {
  btn.disabled = true;
  try {
    const result = await api.put(`/admin/requests/${id}/approve`);
    toast.success(result.message);
    loadRecentRequests();
    loadPendingBadge();
  } catch (error) {
    toast.error(error.message);
    btn.disabled = false;
  }
}

async function quickReject(id, btn) {
  btn.disabled = true;
  try {
    const result = await api.put(`/admin/requests/${id}/reject`);
    toast.success(result.message);
    loadRecentRequests();
    loadPendingBadge();
  } catch (error) {
    toast.error(error.message);
    btn.disabled = false;
  }
}
