// ============================================
// Manage Rules - Add / Edit / Delete
// ============================================

let editingRuleId = null;
let rules = [];

document.addEventListener('DOMContentLoaded', () => {
  loadRules();

  const form = document.getElementById('ruleForm');
  form.addEventListener('submit', saveRule);
});

async function loadRules() {
  const tbody = document.getElementById('rulesTableBody');
  try {
    rules = await api.get('/rules');
    document.getElementById('ruleCount').textContent = `${rules.length} rule(s)`;

    if (!rules || rules.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-table">No rules yet. Click "Add Rule" to create one.</td></tr>`;
      return;
    }

    tbody.innerHTML = rules.map((rule, index) => `
      <tr>
        <td>${index + 1}</td>
        <td><strong>${rule.title}</strong></td>
        <td>${rule.description}</td>
        <td>${rule.order || 0}</td>
        <td>
          <div class="item-actions">
            <button class="btn btn-secondary btn-sm" onclick="openRuleModal('${rule._id}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteRule('${rule._id}')">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-table">⚠️ ${error.message}</td></tr>`;
  }
}

function openRuleModal(id = null) {
  editingRuleId = id;
  const form = document.getElementById('ruleForm');
  form.reset();
  document.getElementById('ruleModalTitle').textContent = id ? 'Edit Rule' : 'Add Rule';
  document.getElementById('ruleFormBtn').textContent = id ? 'Save Changes' : 'Add Rule';

  if (id) {
    const rule = rules.find(r => r._id === id);
    if (rule) {
      document.getElementById('ruleTitle').value = rule.title;
      document.getElementById('ruleDescription').value = rule.description;
      document.getElementById('ruleOrder').value = rule.order || 0;
    }
  }

  openModal('ruleModal');
}

async function saveRule(e) {
  e.preventDefault();

  const title = document.getElementById('ruleTitle').value.trim();
  const description = document.getElementById('ruleDescription').value.trim();
  const order = parseInt(document.getElementById('ruleOrder').value, 10) || 0;

  if (!title || !description) {
    toast.error('Rule title and description are required.');
    return;
  }

  const btn = document.getElementById('ruleFormBtn');
  btn.disabled = true;
  btn.textContent = 'Saving...';

  try {
    const body = { title, description, order };

    if (editingRuleId) {
      await api.put(`/rules/${editingRuleId}`, body);
      toast.success('Rule updated successfully.');
    } else {
      await api.post('/rules', body);
      toast.success('Rule added successfully.');
    }

    closeModal('ruleModal');
    loadRules();
  } catch (error) {
    toast.error(error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = editingRuleId ? 'Save Changes' : 'Add Rule';
  }
}

async function deleteRule(id) {
  if (!confirmDelete('Delete this rule?')) return;

  try {
    await api.delete(`/rules/${id}`);
    toast.success('Rule deleted successfully.');
    loadRules();
  } catch (error) {
    toast.error(error.message);
  }
}
