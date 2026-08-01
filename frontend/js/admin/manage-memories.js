// ============================================
// Manage Memories - Upload / Edit / Delete
// ============================================

let editingMemoryId = null;
let memories = [];

document.addEventListener('DOMContentLoaded', () => {
  loadMemories();

  const form = document.getElementById('memoryForm');
  form.addEventListener('submit', saveMemory);

  const mediaInput = document.getElementById('memoryMedia');
  mediaInput.addEventListener('change', () => previewMedia(mediaInput, 'memoryMediaPreview'));
});

async function loadMemories() {
  const tbody = document.getElementById('memoriesTableBody');
  try {
    memories = await api.get('/memories');
    document.getElementById('memoryCount').textContent = `${memories.length} memory/memories`;

    if (!memories || memories.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-table">No memories yet. Click "Upload Memory" to add one.</td></tr>`;
      return;
    }

    tbody.innerHTML = memories.map(memory => `
      <tr>
        <td>
          ${memory.mediaType === 'video'
            ? `<video src="${memory.mediaUrl}" class="media-thumb" muted preload="metadata"></video>`
            : `<img src="${memory.mediaUrl}" alt="${memory.title}" class="media-thumb">`
          }
        </td>
        <td><strong>${memory.title}</strong></td>
        <td>${memory.caption || '—'}</td>
        <td>📅 ${formatDate(memory.date)}</td>
        <td><span class="badge ${memory.mediaType === 'video' ? 'badge-pending' : 'badge-approved'}">${memory.mediaType}</span></td>
        <td>
          <div class="item-actions">
            <button class="btn btn-secondary btn-sm" onclick="openMemoryModal('${memory._id}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteMemory('${memory._id}')">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-table">⚠️ ${error.message}</td></tr>`;
  }
}

function openMemoryModal(id = null) {
  editingMemoryId = id;
  const form = document.getElementById('memoryForm');
  const preview = document.getElementById('memoryMediaPreview');

  form.reset();
  preview.style.display = 'none';
  preview.innerHTML = '';
  document.getElementById('memoryModalTitle').textContent = id ? 'Edit Memory' : 'Upload Memory';
  document.getElementById('memoryFormBtn').textContent = id ? 'Save Changes' : 'Upload';

  if (id) {
    const memory = memories.find(m => m._id === id);
    if (memory) {
      document.getElementById('memoryTitle').value = memory.title;
      document.getElementById('memoryCaption').value = memory.caption || '';
      document.getElementById('memoryDate').value = memory.date ? memory.date.slice(0, 10) : '';
      if (memory.mediaUrl) {
        preview.innerHTML = memory.mediaType === 'video'
          ? `<video src="${memory.mediaUrl}" controls></video>`
          : `<img src="${memory.mediaUrl}" alt="Preview">`;
        preview.style.display = 'block';
      }
    }
  }

  openModal('memoryModal');
}

async function saveMemory(e) {
  e.preventDefault();

  const title = document.getElementById('memoryTitle').value.trim();
  const caption = document.getElementById('memoryCaption').value.trim();
  const date = document.getElementById('memoryDate').value;
  const mediaFile = document.getElementById('memoryMedia').files[0];

  if (!title) {
    toast.error('Title is required.');
    return;
  }

  // Media file required when adding new
  if (!editingMemoryId && !mediaFile) {
    toast.error('Please choose an image or video file.');
    return;
  }

  const btn = document.getElementById('memoryFormBtn');
  btn.disabled = true;
  btn.textContent = 'Saving...';

  try {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('caption', caption);
    if (date) formData.append('date', date);
    if (mediaFile) formData.append('media', mediaFile);

    if (editingMemoryId) {
      await api.putForm(`/memories/${editingMemoryId}`, formData);
      toast.success('Memory updated successfully.');
    } else {
      await api.postForm('/memories', formData);
      toast.success('Memory uploaded successfully.');
    }

    closeModal('memoryModal');
    loadMemories();
  } catch (error) {
    toast.error(error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = editingMemoryId ? 'Save Changes' : 'Upload';
  }
}

async function deleteMemory(id) {
  if (!confirmDelete('Delete this memory?')) return;

  try {
    await api.delete(`/memories/${id}`);
    toast.success('Memory deleted successfully.');
    loadMemories();
  } catch (error) {
    toast.error(error.message);
  }
}

function previewMedia(input, previewId) {
  const preview = document.getElementById(previewId);
  if (!input.files || !input.files[0]) {
    preview.style.display = 'none';
    preview.innerHTML = '';
    return;
  }
  const file = input.files[0];
  const reader = new FileReader();
  reader.onload = (e) => {
    preview.innerHTML = file.type.startsWith('video/')
      ? `<video src="${e.target.result}" controls></video>`
      : `<img src="${e.target.result}" alt="Preview">`;
    preview.style.display = 'block';
  };
  reader.readAsDataURL(file);
}
