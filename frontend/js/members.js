// Members page logic
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const members = await api.get('/members');
    const container = document.getElementById('membersList');

    if (members.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">👥</div>
          <h3>No Members Yet</h3>
          <p>Members will appear here once they join and get approved by the admin.</p>
          <a href="/join.html" class="btn btn-join mt-1">✨ Join Now</a>
        </div>
      `;
      return;
    }

    container.innerHTML = members.map(member => `
      <div class="member-card animate-on-scroll">
        <div class="member-avatar">${getInitials(member.name)}</div>
        <div class="member-name">${member.name}</div>
        <div class="member-info">
          <span>🏠 Room: ${member.roomNumber}</span>
          <span>📚 ${member.branch}</span>
          <span>📱 ${member.mobileNumber}</span>
        </div>
      </div>
    `).join('');

    initScrollAnimations();
  } catch (error) {
    document.getElementById('membersList').innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-icon">⚠️</div>
        <h3>Could not load members</h3>
        <p>${error.message}</p>
      </div>
    `;
  }
});
