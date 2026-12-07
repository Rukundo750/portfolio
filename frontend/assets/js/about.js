// About page: profile, experience, education and skills.
(function () {
  'use strict';
  const { api, esc, monthYear, year, period, emptyState, errorState, loadingState } = window.Portfolio;

  // Each line of a description becomes one bullet point.
  function bullets(text) {
    const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return '';
    if (lines.length === 1) return `<p class="mb-0">${esc(lines[0])}</p>`;
    return `<ul>${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
  }

  async function load(targetId, path, emptyMessage, render) {
    const box = document.getElementById(targetId);
    box.innerHTML = loadingState();
    try {
      const { data } = await api(path);
      box.innerHTML = data.length ? render(data) : emptyState(emptyMessage);
    } catch (err) {
      box.innerHTML = errorState(err.message);
    }
  }

  function renderExperience(items) {
    return `<ol class="timeline">${items.map((item) => {
      const meta = [period(item.start_date, item.end_date, monthYear), item.location].filter(Boolean);
      return `
        <li>
          <h3>${esc(item.job_title)}</h3>
          <div class="org">${esc(item.organization)}</div>
          <div class="meta">${meta.map(esc).join(' &middot; ')}</div>
          ${bullets(item.description)}
        </li>`;
    }).join('')}</ol>`;
  }

  function renderEducation(items) {
    return `<ol class="timeline">${items.map((item) => `
        <li>
          <h3>${esc(item.qualification)}</h3>
          <div class="org">${esc(item.institution)}</div>
          <div class="meta">${esc(period(item.start_date, item.end_date, year))}</div>
          ${bullets(item.details)}
        </li>`).join('')}</ol>`;
  }

  function renderSkills(items) {
    const groups = new Map(); // keeps categories in display order
    for (const skill of items) {
      if (!groups.has(skill.category)) groups.set(skill.category, []);
      groups.get(skill.category).push(skill.skill_name);
    }
    return [...groups].map(([category, names]) => `
      <div class="col-md-6 col-lg-4">
        <div class="card-plain skill-group">
          <h3 class="mt-0">${esc(category)}</h3>
          <ul class="tags">${names.map((n) => `<li class="tag">${esc(n)}</li>`).join('')}</ul>
        </div>
      </div>`).join('');
  }

  async function loadProfile() {
    try {
      const { data } = await api('/profile');
      document.querySelectorAll('[data-profile]').forEach((el) => {
        const value = data[el.dataset.profile];
        if (value) el.textContent = value;
      });
    } catch { /* keep the built-in text */ }
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    load('experienceList', '/experiences', 'Experience will be added soon.', renderExperience);
    load('educationList', '/education', 'Education will be added soon.', renderEducation);
    load('skillsList', '/skills', 'Skills will be added soon.', renderSkills);
  });
})();
