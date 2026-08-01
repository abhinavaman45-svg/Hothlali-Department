// ============================================
// Manage Home Content - Add / Edit / Delete
// ============================================

let editingHomeId = null;
let homeItems = [];

const SECTION_LABELS = {
  hero: 'Hero',
  announcement: 'Announcement',
  about: 'About',
  gallery: 'Gallery'
};

document.addEventListener('DOMContentLoaded', () => {
  loadHomeContent();

  const form = document.getElementById('homeForm');
  form.addEventListener('submit', saveHomeContent);

  const imageInput = document.getElementById('homeImage');
  imageInput.addEventListener('change', () => previewFile(imageInput, 'homeImagePreview'));
});

async function loadHomeContent() {
  const tbody = document.getElementById('homeTableBody');
  try {
    homeItems = await api.get('/home');
    document.getElementById('homeCount').textContent = `${homeItems.length} section(s)`;

    if (!homeItems || homeItems.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-table">No home content yet. Click "Add Section" to create one.</td></tr>`;
      return;
    }

    tbody.innerHTML = homeItems.map(item => `
      <tr>
        <td><span class="badge badge-approved">${SECTION_LABELS[item.section] || item.section}</span></td>
        <td><strong>${item.heading || '—'}</strong></td>
        <td>${item.text ? item.text.slice(0, 50) + (item.text.length > 50 ? '…' : '') : '—'}</td>
        <td>
          ${item.image
            ? `<img src="${item.image}" alt="${item.heading}" class="media-thumb">`
            : `<div class="media-thumb placeholder">🖼️</div>`
          }
        </td>
        <td>${item.order || 0}</td>
        <td><span class="badge ${item.isActive ? 'badge-active' : 'badge-rejected'}">${item.isActive ? 'Active' : 'Inactive'}</span></td>
        <td>
          <div class="item-actions">
            <button class="btn btn-secondary btn-sm" onclick="openHomeModal('${item._id}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteHomeContent('${item._id}')">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-table">⚠️ ${error.message}</td></tr>`;
  }
}

function openHomeModal(id = null) {
  editingHomeId = id;
  const form = document.getElementById('homeForm');
  const preview = document.getElementById('homeImagePreview');

  form.reset();
  preview.style.display = 'none';
  preview.innerHTML = '';
  document.getElementById('homeModalTitle').textContent = id ? 'Edit Section' : 'Add Section';
  document.getElementById('homeFormBtn').textContent = id ? 'Save Changes' : 'Add Section';

  if (id) {
    const item = homeItems.find(h => h._id === id);
    if (item) {
      document.getElementById('homeSection').value = item.section;
      document.getElementById('homeHeading').value = item.heading || '';
      document.getElementById('homeText').value = item.text || '';
      document.getElementById('homeOrder').value = item.order || 0;
      document.getElementById('homeActive').value = item.isActive ? 'true' : 'false';
      if (item.image) {
        preview.innerHTML = `<img src="${item.image}" alt="Preview">`;
        preview.style.display = 'block';
      }
    }
  }

  openModal('homeModal');
}

async function saveHomeContent(e) {
  e.preventDefault();

  const section = document.getElementById('homeSection').value;
  const heading = document.getElementById('homeHeading').value.trim();
  const text = document.getElementById('homeText').value.trim();
  const order = parseInt(document.getElementById('homeOrder').value, 10) || 0;
  const isActive = document.getElementById('homeActive').value === 'true';
  const imageFile = document.getElementById('homeImage').files[0];

  if (!section) {
    toast.error('Section type is required.');
    return;
  }

  const btn = document.getElementById('homeFormBtn');
  btn.disabled = true;
  btn.textContent = 'Saving...';

  try {
    const formData = new FormData();
    formData.append('section', section);
    formData.append('heading', heading);
    formData.append('text', text);
    formData.append('order', order);
    formData.append('isActive', isActive);
    if (imageFile) formData.append('image', imageFile);

    if (editingHomeId) {
      await api.putForm(`/home/${editingHomeId}`, formData);
      toast.success('Section updated successfully.');
    } else {
      await api.postForm('/home', formData);
      toast.success('Section added successfully.');
    }

    closeModal('homeModal');
    loadHomeContent();
  } catch (error) {
    toast.error(error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = editingHomeId ? 'Save Changes' : 'Add Section';
  }
}

async function deleteHomeContent(id) {
  if (!confirmDelete('Delete this section?')) return;

  try {
    await api.delete(`/home/${id}`);
    toast.success('Section deleted successfully.');
    loadHomeContent();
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
