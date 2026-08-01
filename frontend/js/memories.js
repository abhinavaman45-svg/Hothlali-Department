// Memories page logic
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const memories = await api.get('/memories');
    const container = document.getElementById('memoriesList');

    if (memories.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">📸</div>
          <h3>No Memories Yet</h3>
          <p>Photos and videos will appear here once the admin uploads them.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = memories.map((memory, index) => `
      <div class="gallery-item animate-on-scroll" onclick="openLightbox(${index})" data-index="${index}">
        ${memory.mediaType === 'video'
          ? `<video src="${memory.mediaUrl}" muted preload="metadata"></video>`
          : `<img src="${memory.mediaUrl}" alt="${memory.title}" loading="lazy">`
        }
        <div class="gallery-overlay">
          <h4>${memory.title}</h4>
          <p>${memory.caption || formatDate(memory.date)}</p>
        </div>
      </div>
    `).join('');

    // Store memories data for lightbox
    window.memoriesData = memories;
    initScrollAnimations();
  } catch (error) {
    document.getElementById('memoriesList').innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-icon">⚠️</div>
        <h3>Could not load memories</h3>
        <p>${error.message}</p>
      </div>
    `;
  }
});

function openLightbox(index) {
  const memory = window.memoriesData[index];
  if (!memory) return;

  const lightbox = document.getElementById('lightbox');
  const mediaContainer = document.getElementById('lightboxMedia');
  const captionEl = document.getElementById('lightboxCaption');

  if (memory.mediaType === 'video') {
    mediaContainer.innerHTML = `<video src="${memory.mediaUrl}" controls autoplay style="max-width: 100%; max-height: 80vh; border-radius: var(--radius-md);"></video>`;
  } else {
    mediaContainer.innerHTML = `<img src="${memory.mediaUrl}" alt="${memory.title}">`;
  }

  captionEl.innerHTML = `<strong>${memory.title}</strong>${memory.caption ? ` — ${memory.caption}` : ''}`;
  lightbox.classList.add('active');

  // Close on background click
  lightbox.onclick = (e) => {
    if (e.target === lightbox) closeLightbox();
  };
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  lightbox.classList.remove('active');
  // Stop video if playing
  const video = lightbox.querySelector('video');
  if (video) video.pause();
}

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});
