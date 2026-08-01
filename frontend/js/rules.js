// Rules page logic
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const rules = await api.get('/rules');
    const container = document.getElementById('rulesList');

    if (rules.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📜</div>
          <h3>No Rules Yet</h3>
          <p>Department rules will appear here once the admin adds them.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = rules.map((rule, index) => `
      <div class="rule-item animate-on-scroll">
        <div class="rule-number">${index + 1}</div>
        <div class="rule-content">
          <h3>${rule.title}</h3>
          <p>${rule.description}</p>
        </div>
      </div>
    `).join('');

    initScrollAnimations();
  } catch (error) {
    document.getElementById('rulesList').innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <h3>Could not load rules</h3>
        <p>${error.message}</p>
      </div>
    `;
  }
});
