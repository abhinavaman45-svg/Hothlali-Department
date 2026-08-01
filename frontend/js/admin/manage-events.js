// ============================================
// Manage Events - Add / Edit / Delete
// ============================================

let editingEventId = null;
let events = [];

document.addEventListener('DOMContentLoaded', () => {
  loadEvents();

  const form = document.getElementById('eventForm');
  form.addEventListener('submit', saveEvent);

  const imageInput = document.getElementById('eventImage');
  imageInput.addEventListener('change', () => previewFile(imageInput, 'eventImagePreview'));
});

async function loadEvents() {
  const tbody = document.getElementById('eventsTableBody');
  try {
    events = await api.get('/events');
    document.getElementById('eventCount').textContent = `${events.length} event(s)`;

    if (!events || events.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-table">No events yet. Click "Add Event" to create one.</td></tr>`;
      return;
    }

    tbody.innerHTML = events.map(event => `
      <tr>
        <td>
          ${event.image
            ? `<img src="${event.image}" alt="${event.title}" class="media-thumb">`
            : `<div class="media-thumb placeholder">📅</div>`
          }
        </td>
        <td><strong>${event.title}</strong></td>
        <td>📅 ${formatDate(event.date)}</td>
        <td>${event.description || '—'}</td>
        <td>
          <div class="item-actions">
            <button class="btn btn-secondary btn-sm" onclick="openEventModal('${event._id}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteEvent('${event._id}')">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-table">⚠️ ${error.message}</td></tr>`;
  }
}

function openEventModal(id = null) {
  editingEventId = id;
  const form = document.getElementById('eventForm');
  const preview = document.getElementById('eventImagePreview');

  form.reset();
  preview.style.display = 'none';
  preview.innerHTML = '';
  document.getElementById('eventModalTitle').textContent = id ? 'Edit Event' : 'Add Event';
  document.getElementById('eventFormBtn').textContent = id ? 'Save Changes' : 'Add Event';

  if (id) {
    const event = events.find(e => e._id === id);
    if (event) {
      document.getElementById('eventTitle').value = event.title;
      document.getElementById('eventDate').value = event.date ? event.date.slice(0, 10) : '';
      document.getElementById('eventDescription').value = event.description || '';
      if (event.image) {
        preview.innerHTML = `<img src="${event.image}" alt="Preview">`;
        preview.style.display = 'block';
      }
    }
  }

  openModal('eventModal');
}

async function saveEvent(e) {
  e.preventDefault();

  const title = document.getElementById('eventTitle').value.trim();
  const date = document.getElementById('eventDate').value;
  const description = document.getElementById('eventDescription').value.trim();
  const imageFile = document.getElementById('eventImage').files[0];

  if (!title || !date) {
    toast.error('Event name and date are required.');
    return;
  }

  const btn = document.getElementById('eventFormBtn');
  btn.disabled = true;
  btn.textContent = 'Saving...';

  try {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('date', date);
    formData.append('description', description);
    if (imageFile) formData.append('image', imageFile);

    if (editingEventId) {
      await api.putForm(`/events/${editingEventId}`, formData);
      toast.success('Event updated successfully.');
    } else {
      await api.postForm('/events', formData);
      toast.success('Event added successfully.');
    }

    closeModal('eventModal');
    loadEvents();
  } catch (error) {
    toast.error(error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = editingEventId ? 'Save Changes' : 'Add Event';
  }
}

async function deleteEvent(id) {
  if (!confirmDelete('Delete this event?')) return;

  try {
    await api.delete(`/events/${id}`);
    toast.success('Event deleted successfully.');
    loadEvents();
  } catch (error) {
    toast.error(error.message);
  }
}

function previewFile(input, previewId) {
  const preview = document.getElementById(previewId);
  if (!input.files || !input.files[0]) {
    preview.style.display = 'none';
    preview.innerHTML = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
    preview.style.display = 'block';
  };
  reader.readAsDataURL(input.files[0]);
}
