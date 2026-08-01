// ============================================
// Manage Members - Add / Edit / Delete
// ============================================

let editingMemberId = null;
let members = [];

document.addEventListener('DOMContentLoaded', () => {
  loadMembers();

  const form = document.getElementById('memberForm');
  form.addEventListener('submit', saveMember);
});

async function loadMembers() {
  const tbody = document.getElementById('membersTableBody');
  try {
    members = await api.get('/members');
    document.getElementById('memberCount').textContent = `${members.length} member(s)`;

    if (!members || members.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-table">No members yet. Click "Add Member" to add one.</td></tr>`;
      return;
    }

    tbody.innerHTML = members.map(member => `
      <tr>
        <td><strong>${member.name}</strong></td>
        <td>🚪 ${member.roomNumber}</td>
        <td>🎓 ${member.branch}</td>
        <td>📱 ${member.mobileNumber}</td>
        <td>
          <div class="item-actions">
            <button class="btn btn-secondary btn-sm" onclick="openMemberModal('${member._id}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteMember('${member._id}')">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-table">⚠️ ${error.message}</td></tr>`;
  }
}

function openMemberModal(id = null) {
  editingMemberId = id;
  const form = document.getElementById('memberForm');
  form.reset();
  document.getElementById('memberModalTitle').textContent = id ? 'Edit Member' : 'Add Member';
  document.getElementById('memberFormBtn').textContent = id ? 'Save Changes' : 'Add Member';
  document.querySelector('.form-hint').style.display = id ? '' : 'none';

  if (id) {
    const member = members.find(m => m._id === id);
    if (member) {
      document.getElementById('memberName').value = member.name;
      document.getElementById('memberRoom').value = member.roomNumber;
      document.getElementById('memberBranch').value = member.branch;
      document.getElementById('memberMobile').value = member.mobileNumber;
    }
  }

  openModal('memberModal');
}

async function saveMember(e) {
  e.preventDefault();

  const name = document.getElementById('memberName').value.trim();
  const roomNumber = document.getElementById('memberRoom').value.trim();
  const branch = document.getElementById('memberBranch').value.trim();
  const mobileNumber = document.getElementById('memberMobile').value.trim();
  const password = document.getElementById('memberPassword').value;

  if (!name || !roomNumber || !branch || !mobileNumber) {
    toast.error('All fields are required.');
    return;
  }

  if (!/^\d{10}$/.test(mobileNumber)) {
    toast.error('Mobile number must be exactly 10 digits.');
    return;
  }

  if (password && password.length < 6) {
    toast.error('Password must be at least 6 characters.');
    return;
  }

  const btn = document.getElementById('memberFormBtn');
  btn.disabled = true;
  btn.textContent = 'Saving...';

  try {
    const body = { name, roomNumber, branch, mobileNumber };
    if (password) body.password = password;

    if (editingMemberId) {
      await api.put(`/members/${editingMemberId}`, body);
      toast.success('Member updated successfully.');
    } else {
      await api.post('/members', body);
      toast.success('Member added successfully.');
    }

    closeModal('memberModal');
    loadMembers();
  } catch (error) {
    toast.error(error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = editingMemberId ? 'Save Changes' : 'Add Member';
  }
}

async function deleteMember(id) {
  if (!confirmDelete('Remove this member?')) return;

  try {
    await api.delete(`/members/${id}`);
    toast.success('Member removed successfully.');
    loadMembers();
  } catch (error) {
    toast.error(error.message);
  }
}
