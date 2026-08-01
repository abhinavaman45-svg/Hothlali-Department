// ============================================
// Home Page Logic
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
  await loadHomeContent();
  await loadStats();
  await loadRecentEvents();
  await loadRecentMemories();
});

/**
 * Load admin-managed home content
 */
async function loadHomeContent() {
  try {
    const content = await api.get('/home');

    // Update hero if admin set hero content
    const heroContent = content.find(c => c.section === 'hero');
    if (heroContent) {
      const heroTitle = document.querySelector('.hero h1');
      const heroSubtitle = document.getElementById('heroSubtitle');
      if (heroContent.heading && heroTitle) {
        heroTitle.innerHTML = heroContent.heading.includes('Hothlali')
          ? heroContent.heading.replace('Hothlali', '<span class="gradient-text">Hothlali</span>')
          : `<span class="gradient-text">${heroContent.heading}</span>`;
      }
      if (heroContent.text && heroSubtitle) {
        heroSubtitle.textContent = heroContent.text;
      }
    }

    // Load announcements
    const announcements = content.filter(c => c.section === 'announcement');
    const container = document.getElementById('announcementsContent');
    if (announcements.length > 0 && container) {
      container.innerHTML = announcements.map(a => `
        <div class="card animate-on-scroll" style="margin-bottom: var(--space-lg);">
          <div class="card-body">
            ${a.heading ? `<h3 class="card-title">📢 ${a.heading}</h3>` : ''}
            ${a.text ? `<p class="card-text">${a.text}</p>` : ''}
            ${a.image ? `<img src="${a.image}" alt="${a.heading || 'Announcement'}" style="margin-top: var(--space-md); border-radius: var(--radius-sm); max-height: 300px; object-fit: cover;">` : ''}
          </div>
        </div>
      `).join('');
      initScrollAnimations();
    }
  } catch (error) {
    console.log('No home content yet:', error.message);
  }
}

/**
 * Load quick stats
 */
async function loadStats() {
  try {
    const [members, events, memories, rules] = await Promise.all([
      api.get('/members'),
      api.get('/events'),
      api.get('/memories'),
      api.get('/rules')
    ]);

    animateCounter('memberCount', members.length);
    animateCounter('eventCount', events.length);
    animateCounter('memoryCount', memories.length);
    animateCounter('ruleCount', rules.length);
  } catch (error) {
    console.log('Error loading stats:', error.message);
  }
}

/**
 * Animate number counter
 */
function animateCounter(elementId, target) {
  const el = document.getElementById(elementId);
  if (!el) return;

  let current = 0;
  const increment = Math.max(1, Math.ceil(target / 30));
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = current;
  }, 40);
}

/**
 * Load recent events (last 3)
 */
async function loadRecentEvents() {
  try {
    const events = await api.get('/events');
    const container = document.getElementById('recentEventsList');

    if (events.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">📅</div>
          <h3>No Events Yet</h3>
          <p>Events will appear here once the admin adds them.</p>
        </div>
      `;
      return;
    }

    const recent = events.slice(0, 3);
    container.innerHTML = recent.map(event => `
      <div class="card animate-on-scroll">
        ${event.image
          ? `<img src="${event.image}" alt="${event.title}" class="card-image">`
          : `<div class="card-image-placeholder">📅</div>`
        }
        <div class="card-body">
          <h3 class="card-title">${event.title}</h3>
          <p class="card-text">${event.description || 'No description available.'}</p>
          <div class="card-meta">
            <span>📅 ${formatDate(event.date)}</span>
          </div>
        </div>
      </div>
    `).join('');

    initScrollAnimations();
  } catch (error) {
    console.log('Error loading events:', error.message);
  }
}

/**
 * Load recent memories (last 6)
 */
async function loadRecentMemories() {
  try {
    const memories = await api.get('/memories');
    const container = document.getElementById('recentMemoriesList');

    if (memories.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">📸</div>
          <h3>No Memories Yet</h3>
          <p>Memories will appear here once the admin uploads them.</p>
        </div>
      `;
      return;
    }

    const recent = memories.slice(0, 6);
    container.innerHTML = recent.map(memory => `
      <div class="gallery-item animate-on-scroll">
        ${memory.mediaType === 'video'
          ? `<video src="${memory.mediaUrl}" muted></video>`
          : `<img src="${memory.mediaUrl}" alt="${memory.title}">`
        }
        <div class="gallery-overlay">
          <h4>${memory.title}</h4>
          <p>${memory.caption || formatDate(memory.date)}</p>
        </div>
      </div>
    `).join('');

    initScrollAnimations();
  } catch (error) {
    console.log('Error loading memories:', error.message);
  }
}
