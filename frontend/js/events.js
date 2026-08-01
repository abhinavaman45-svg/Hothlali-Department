// Events page logic
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const events = await api.get('/events');
    const container = document.getElementById('eventsList');

    if (events.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">📅</div>
          <h3>No Events Yet</h3>
          <p>Events will appear here once the admin adds them. Stay tuned!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = events.map(event => `
      <div class="card animate-on-scroll">
        ${event.image
          ? `<img src="${event.image}" alt="${event.title}" class="card-image">`
          : `<div class="card-image-placeholder">📅</div>`
        }
        <div class="card-body">
          <h3 class="card-title">${event.title}</h3>
          <p class="card-text">${event.description || 'No description provided.'}</p>
          <div class="card-meta">
            <span>📅 ${formatDate(event.date)}</span>
          </div>
        </div>
      </div>
    `).join('');

    initScrollAnimations();
  } catch (error) {
    document.getElementById('eventsList').innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-icon">⚠️</div>
        <h3>Could not load events</h3>
        <p>${error.message}</p>
      </div>
    `;
  }
});
