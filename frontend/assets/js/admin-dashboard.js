// Admin dashboard: messages inbox, content management and profile.
// The server checks the session on every /api/admin request; this page only
// decides what to show.
(function () {
  'use strict';
  const { api, esc, monthYear, year, period, STATUS_LABELS } = window.Portfolio;

  const MESSAGE_STATUSES = ['new', 'read', 'replied', 'archived'];
  const yesNo = (value) => (value ? 'Yes' : 'No');

  // One entry per manageable content type. `fields` drives the add/edit form.
  const RESOURCES = {
    projects: {
      title: 'Projects',
      singular: 'project',
      listPath: '/admin/projects',
      basePath: '/admin/projects',
      intro: 'Only published projects are visible on the website. Drafts stay here.',
      columns: [
        { label: 'Title', main: true, value: (r) => r.title },
        { label: 'Status', value: (r) => STATUS_LABELS[r.status] || r.status },
        { label: 'Published', value: (r) => yesNo(r.is_published) },
        { label: 'Featured', value: (r) => yesNo(r.featured) }
      ],
      fields: [
        { name: 'title', label: 'Title', type: 'text', required: true, max: 180 },
        { name: 'slug', label: 'Slug', type: 'text', max: 200, help: 'Used in the page address. Leave empty to create it from the title.' },
        { name: 'summary', label: 'Short summary', type: 'textarea', rows: 2, required: true, max: 500 },
        { name: 'problem', label: 'Problem or need', type: 'textarea', rows: 3, max: 5000 },
        { name: 'solution', label: 'Solution and main features', type: 'textarea', rows: 3, max: 5000 },
        { name: 'role', label: 'Your role and contribution', type: 'textarea', rows: 2, max: 5000 },
        { name: 'technologies', label: 'Technologies', type: 'tags', help: 'Separate with commas, for example: JavaScript, Node.js, MySQL' },
        { name: 'status', label: 'Status', type: 'select', half: true, options: Object.entries(STATUS_LABELS), fallback: 'in_progress' },
        { name: 'image_path', label: 'Image path', type: 'text', half: true, max: 255, help: 'A file placed in frontend/assets/images, e.g. /assets/images/projects/sokoni.webp' },
        { name: 'demo_url', label: 'Live link', type: 'url', half: true, max: 500, help: 'Must start with https://' },
        { name: 'repository_url', label: 'Repository link', type: 'url', half: true, max: 500, help: 'Only if the repository is public.' },
        { name: 'is_published', label: 'Published (visible on the website)', type: 'checkbox', half: true },
        { name: 'featured', label: 'Featured on the home page', type: 'checkbox', half: true }
      ]
    },
    experiences: {
      title: 'Experience',
      singular: 'experience entry',
      listPath: '/experiences',
      basePath: '/admin/experiences',
      columns: [
        { label: 'Job title', main: true, value: (r) => r.job_title },
        { label: 'Organization', value: (r) => r.organization },
        { label: 'Period', value: (r) => period(r.start_date, r.end_date, monthYear) }
      ],
      fields: [
        { name: 'job_title', label: 'Job title', type: 'text', required: true, max: 180 },
        { name: 'organization', label: 'Organization', type: 'text', required: true, max: 180, half: true },
        { name: 'location', label: 'Location', type: 'text', max: 150, half: true },
        { name: 'start_date', label: 'Start date', type: 'date', half: true },
        { name: 'end_date', label: 'End date', type: 'date', half: true, help: 'Leave empty if this is your current role.' },
        { name: 'description', label: 'Responsibilities', type: 'textarea', rows: 5, max: 5000, help: 'One responsibility per line.' },
        { name: 'sort_order', label: 'Sort order', type: 'number', half: true, help: 'Lower numbers appear first. Leave 0 to sort by date.' }
      ]
    },
    education: {
      title: 'Education',
      singular: 'education entry',
      listPath: '/education',
      basePath: '/admin/education',
      columns: [
        { label: 'Qualification', main: true, value: (r) => r.qualification },
        { label: 'Institution', value: (r) => r.institution },
        { label: 'Years', value: (r) => period(r.start_date, r.end_date, year) }
      ],
      fields: [
        { name: 'qualification', label: 'Qualification', type: 'text', required: true, max: 180 },
        { name: 'institution', label: 'Institution', type: 'text', required: true, max: 180 },
        { name: 'start_date', label: 'Start date', type: 'date', half: true },
        { name: 'end_date', label: 'End date', type: 'date', half: true, help: 'Leave empty if still studying.' },
        { name: 'details', label: 'Details', type: 'textarea', rows: 3, max: 5000 }
      ]
    },
    skills: {
      title: 'Skills',
      singular: 'skill',
      listPath: '/skills',
      basePath: '/admin/skills',
      intro: 'Skills are grouped by category on the website. List only skills you can demonstrate.',
      columns: [
        { label: 'Skill', main: true, value: (r) => r.skill_name },
        { label: 'Category', value: (r) => r.category },
        { label: 'Order', value: (r) => r.display_order }
      ],
      fields: [
        { name: 'skill_name', label: 'Skill', type: 'text', required: true, max: 120 },
        { name: 'category', label: 'Category', type: 'text', required: true, max: 100, half: true, help: 'For example: Full-stack development' },
        { name: 'display_order', label: 'Display order', type: 'number', half: true, help: 'Lower numbers appear first.' }
      ]
    }
  };

  const PROFILE_FIELDS = [
    { name: 'full_name', label: 'Full name', type: 'text', required: true, max: 150 },
    { name: 'headline', label: 'Headline', type: 'text', required: true, max: 200 },
    { name: 'summary', label: 'Summary', type: 'textarea', rows: 5, required: true, max: 5000 },
    { name: 'location_public', label: 'Public location', type: 'text', max: 150, half: true, help: 'City and country only.' },
    { name: 'email_public', label: 'Public email', type: 'email', max: 190, half: true, help: 'Shown on the Contact page. Leave empty to hide.' },
    { name: 'phone_public', label: 'Public phone', type: 'text', max: 40, half: true, help: 'Shown on the Contact page. Leave empty to hide.' },
    { name: 'cv_path', label: 'CV file path', type: 'text', max: 255, half: true, help: 'Put the approved PDF in frontend/assets/cv, then enter e.g. /assets/cv/rukundo-cv.pdf. Leave empty to hide the download link.' }
  ];

  const state = { tab: 'messages', rows: [], editing: null, messageStatus: '', messagePage: 1 };
  let panel;
  let modal;

  // ---------- Feedback ----------
  function toast(type, message) {
    const area = document.getElementById('toastArea');
    const el = document.createElement('div');
    el.className = `alert alert-${type}`;
    el.textContent = message;
    area.appendChild(el);
    setTimeout(() => el.remove(), 5000);
  }

  // Any 401 means the session has ended: go back to the sign-in page.
  async function call(path, options) {
    try {
      return await api(path, options);
    } catch (err) {
      if (err.status === 401) {
        window.location.replace('/admin/login.html');
      }
      throw err;
    }
  }

  // ---------- Form building ----------
  function fieldHtml(field, value, prefix) {
    const id = `${prefix}-${field.name}`;
    const col = field.half ? 'col-md-6' : 'col-12';
    const help = field.help ? `<div class="form-text" id="${id}-help">${esc(field.help)}</div>` : '';
    const common = `id="${id}" name="${field.name}"${field.help ? ` aria-describedby="${id}-help"` : ''}${field.required ? ' required' : ''}${field.max ? ` maxlength="${field.max}"` : ''}`;
    const label = `<label class="form-label" for="${id}">${esc(field.label)}${field.required ? ' <span class="text-danger" aria-hidden="true">*</span>' : ''}</label>`;

    if (field.type === 'checkbox') {
      return `<div class="${col}"><div class="form-check mt-2">
        <input class="form-check-input" type="checkbox" id="${id}" name="${field.name}"${value ? ' checked' : ''}>
        <label class="form-check-label" for="${id}">${esc(field.label)}</label></div></div>`;
    }
    if (field.type === 'textarea') {
      return `<div class="${col}">${label}<textarea class="form-control" rows="${field.rows || 3}" ${common}>${esc(value)}</textarea>${help}</div>`;
    }
    if (field.type === 'select') {
      const current = value || field.fallback;
      const options = field.options
        .map(([v, text]) => `<option value="${esc(v)}"${v === current ? ' selected' : ''}>${esc(text)}</option>`)
        .join('');
      return `<div class="${col}">${label}<select class="form-select" ${common}>${options}</select>${help}</div>`;
    }
    const shown = field.type === 'tags' ? (Array.isArray(value) ? value.join(', ') : '') : (value ?? '');
    const inputType = { tags: 'text', number: 'number' }[field.type] || field.type;
    const extra = field.type === 'number' ? ' min="0" step="1"' : '';
    return `<div class="${col}">${label}<input class="form-control" type="${inputType}" value="${esc(shown)}"${extra} ${common}>${help}</div>`;
  }

  function readForm(form, fields) {
    const body = {};
    for (const field of fields) {
      const input = form.elements[field.name];
      if (field.type === 'checkbox') body[field.name] = input.checked;
      else if (field.type === 'tags') body[field.name] = input.value.split(',').map((t) => t.trim()).filter(Boolean);
      else if (field.type === 'number') body[field.name] = input.value === '' ? 0 : Number(input.value);
      else body[field.name] = input.value.trim();
    }
    return body;
  }

  // ---------- Content tabs (projects, experience, education, skills) ----------
  async function renderResource(key) {
    const resource = RESOURCES[key];
    panel.innerHTML = `
      <div class="panel-head">
        <h2>${esc(resource.title)}</h2>
        <button class="btn btn-accent" type="button" data-action="add"><i class="bi bi-plus-lg" aria-hidden="true"></i>Add ${esc(resource.singular)}</button>
      </div>
      ${resource.intro ? `<p class="text-secondary">${esc(resource.intro)}</p>` : ''}
      <div id="listBox">${window.Portfolio.loadingState()}</div>`;

    const box = document.getElementById('listBox');
    try {
      const { data } = await call(resource.listPath);
      if (state.tab !== key) return;
      state.rows = data;
      if (data.length === 0) {
        box.innerHTML = window.Portfolio.emptyState(`Nothing here yet. Use "Add ${resource.singular}" to create the first one.`);
        return;
      }
      box.innerHTML = `
        <div class="admin-table-wrap">
          <table class="table admin-table">
            <thead><tr>${resource.columns.map((c) => `<th scope="col">${esc(c.label)}</th>`).join('')}<th scope="col" class="actions">Actions</th></tr></thead>
            <tbody>${data.map((row) => `
              <tr>
                ${resource.columns.map((c) => `<td${c.main ? ' class="cell-main"' : ''}>${esc(c.value(row))}</td>`).join('')}
                <td class="actions">
                  <button class="btn btn-sm btn-outline-primary" type="button" data-action="edit" data-id="${row.id}">Edit</button>
                  <button class="btn btn-sm btn-outline-danger" type="button" data-action="delete" data-id="${row.id}">Delete</button>
                </td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    } catch (err) {
      box.innerHTML = window.Portfolio.errorState(err.message);
    }
  }

  function openEditor(row) {
    const resource = RESOURCES[state.tab];
    state.editing = row || null;
    document.getElementById('editModalTitle').textContent = `${row ? 'Edit' : 'Add'} ${resource.singular}`;
    document.getElementById('editAlert').innerHTML = '';
    document.getElementById('editFields').innerHTML =
      resource.fields.map((f) => fieldHtml(f, row ? row[f.name] : undefined, 'edit')).join('');
    modal.show();
  }

  async function saveEditor(event) {
    event.preventDefault();
    const resource = RESOURCES[state.tab];
    const form = event.currentTarget;
    const button = document.getElementById('editSave');
    const body = readForm(form, resource.fields);
    const alertBox = document.getElementById('editAlert');

    const missing = resource.fields.find((f) => f.required && !body[f.name]);
    if (missing) {
      alertBox.innerHTML = `<div class="alert alert-danger">${esc(missing.label)} is required.</div>`;
      form.elements[missing.name].focus();
      return;
    }

    button.disabled = true;
    try {
      if (state.editing) {
        await call(`${resource.basePath}/${state.editing.id}`, { method: 'PUT', body });
      } else {
        await call(resource.basePath, { method: 'POST', body });
      }
      modal.hide();
      toast('success', `The ${resource.singular} was ${state.editing ? 'updated' : 'added'}.`);
      renderResource(state.tab);
    } catch (err) {
      alertBox.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`;
    } finally {
      button.disabled = false;
    }
  }

  async function deleteRow(id) {
    const resource = RESOURCES[state.tab];
    const row = state.rows.find((r) => r.id === id);
    const name = row ? resource.columns[0].value(row) : `this ${resource.singular}`;
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await call(`${resource.basePath}/${id}`, { method: 'DELETE' });
      toast('success', `The ${resource.singular} was deleted.`);
      renderResource(state.tab);
    } catch (err) {
      toast('danger', err.message);
    }
  }

  // ---------- Messages ----------
  function formatDateTime(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }

  function updateBadge(count) {
    const badge = document.getElementById('newBadge');
    badge.textContent = count;
    badge.classList.toggle('d-none', !count);
    badge.setAttribute('aria-label', `${count} new`);
  }

  async function renderMessages() {
    const options = ['', ...MESSAGE_STATUSES]
      .map((s) => `<option value="${s}"${s === state.messageStatus ? ' selected' : ''}>${s ? s[0].toUpperCase() + s.slice(1) : 'All messages'}</option>`)
      .join('');
    panel.innerHTML = `
      <div class="panel-head">
        <h2>Messages</h2>
        <div>
          <label class="visually-hidden" for="messageFilter">Filter messages by status</label>
          <select class="form-select" id="messageFilter">${options}</select>
        </div>
      </div>
      <div id="listBox">${window.Portfolio.loadingState()}</div>`;

    const box = document.getElementById('listBox');
    try {
      const query = new URLSearchParams({ page: String(state.messagePage) });
      if (state.messageStatus) query.set('status', state.messageStatus);
      const { data, meta } = await call(`/admin/messages?${query}`);
      if (state.tab !== 'messages') return;
      updateBadge(meta.newCount);

      if (data.length === 0) {
        box.innerHTML = window.Portfolio.emptyState(state.messageStatus
          ? 'No messages with this status.'
          : 'No messages yet. Messages sent from the Contact page will appear here.');
        return;
      }

      const cards = data.map((m) => `
        <article class="message-card${m.status === 'new' ? ' is-new' : ''}">
          <h3>${esc(m.subject)}</h3>
          <div class="from">${esc(m.name)} &middot; <a href="mailto:${esc(m.email)}">${esc(m.email)}</a> &middot; ${esc(formatDateTime(m.created_at))}</div>
          <p class="text">${esc(m.message)}</p>
          <div class="d-flex flex-wrap gap-2 align-items-center">
            <label class="small fw-semibold" for="status-${m.id}">Status</label>
            <select class="form-select form-select-sm" id="status-${m.id}" data-action="status" data-id="${m.id}">
              ${MESSAGE_STATUSES.map((s) => `<option value="${s}"${s === m.status ? ' selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}
            </select>
          </div>
        </article>`).join('');

      const pager = meta.totalPages > 1 ? `
        <nav class="d-flex justify-content-between align-items-center mt-3" aria-label="Message pages">
          <button class="btn btn-sm btn-outline-primary" type="button" data-action="page" data-page="${meta.page - 1}"${meta.page <= 1 ? ' disabled' : ''}>Previous</button>
          <span class="text-secondary small">Page ${meta.page} of ${meta.totalPages} (${meta.total} messages)</span>
          <button class="btn btn-sm btn-outline-primary" type="button" data-action="page" data-page="${meta.page + 1}"${meta.page >= meta.totalPages ? ' disabled' : ''}>Next</button>
        </nav>` : '';

      box.innerHTML = cards + pager;
    } catch (err) {
      box.innerHTML = window.Portfolio.errorState(err.message);
    }
  }

  async function changeMessageStatus(select) {
    try {
      await call(`/admin/messages/${select.dataset.id}`, { method: 'PATCH', body: { status: select.value } });
      toast('success', `Message marked as ${select.value}.`);
      renderMessages();
    } catch (err) {
      toast('danger', err.message);
      renderMessages();
    }
  }

  // ---------- Profile ----------
  async function renderProfile() {
    panel.innerHTML = `
      <div class="panel-head"><h2>Profile</h2></div>
      <p class="text-secondary">This text appears on the Home, About and Contact pages. Publish only contact details you are happy to make public.</p>
      <div id="listBox">${window.Portfolio.loadingState()}</div>`;
    const box = document.getElementById('listBox');

    let profile = {};
    try {
      ({ data: profile } = await call('/profile'));
    } catch (err) {
      if (err.status !== 404) {
        box.innerHTML = window.Portfolio.errorState(err.message);
        return;
      }
    }
    if (state.tab !== 'profile') return;

    box.innerHTML = `
      <form class="form-panel" id="profileForm" novalidate>
        <div id="profileAlert" role="alert" aria-live="assertive"></div>
        <div class="row g-3">${PROFILE_FIELDS.map((f) => fieldHtml(f, profile[f.name], 'profile')).join('')}</div>
        <button class="btn btn-primary mt-4" type="submit" id="profileSave">Save profile</button>
      </form>`;

    document.getElementById('profileForm').addEventListener('submit', async (event) => {
      event.preventDefault();
      const button = document.getElementById('profileSave');
      const alertBox = document.getElementById('profileAlert');
      alertBox.innerHTML = '';
      button.disabled = true;
      try {
        await call('/admin/profile', { method: 'PUT', body: readForm(event.currentTarget, PROFILE_FIELDS) });
        toast('success', 'Profile saved.');
      } catch (err) {
        alertBox.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`;
      } finally {
        button.disabled = false;
      }
    });
  }

  // ---------- Tabs ----------
  function showTab(tab) {
    state.tab = tab;
    state.rows = [];
    document.querySelectorAll('.admin-tabs [data-tab]').forEach((button) => {
      button.setAttribute('aria-selected', String(button.dataset.tab === tab));
    });
    if (tab === 'messages') renderMessages();
    else if (tab === 'profile') renderProfile();
    else renderResource(tab);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    panel = document.getElementById('panel');

    // Check the session before showing anything.
    try {
      const { data } = await api('/admin/me');
      document.getElementById('adminEmail').textContent = `Signed in as ${data.email}`;
    } catch {
      window.location.replace('/admin/login.html');
      return;
    }

    modal = new window.bootstrap.Modal(document.getElementById('editModal'));
    document.getElementById('editForm').addEventListener('submit', saveEditor);

    document.querySelector('.admin-tabs').addEventListener('click', (event) => {
      const button = event.target.closest('[data-tab]');
      if (button) showTab(button.dataset.tab);
    });

    panel.addEventListener('click', (event) => {
      const target = event.target.closest('button[data-action]');
      if (!target) return;
      const id = Number(target.dataset.id);
      if (target.dataset.action === 'add') openEditor(null);
      if (target.dataset.action === 'edit') openEditor(state.rows.find((r) => r.id === id));
      if (target.dataset.action === 'delete') deleteRow(id);
      if (target.dataset.action === 'page') {
        state.messagePage = Number(target.dataset.page);
        renderMessages();
      }
    });

    panel.addEventListener('change', (event) => {
      if (event.target.id === 'messageFilter') {
        state.messageStatus = event.target.value;
        state.messagePage = 1;
        renderMessages();
      } else if (event.target.dataset.action === 'status') {
        changeMessageStatus(event.target);
      }
    });

    document.getElementById('logoutButton').addEventListener('click', async () => {
      try { await api('/admin/logout', { method: 'POST' }); } catch { /* session already gone */ }
      window.location.replace('/admin/login.html');
    });

    showTab('messages');
  });
})();
