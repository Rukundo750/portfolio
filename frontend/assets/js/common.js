// Shared helpers for every page. Exposed as window.Portfolio.
(function () {
  'use strict';

  class ApiError extends Error {
    constructor(message, status, errors) {
      super(message);
      this.status = status;
      this.errors = errors || [];
    }
  }

  // Calls the Express API and returns the parsed JSON body ({ success, data, meta }).
  async function api(path, options = {}) {
    const init = {
      method: options.method || 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json', 'X-Requested-With': 'fetch' }
    };
    if (options.body !== undefined) {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(options.body);
    }

    let response;
    try {
      response = await fetch('/api' + path, init);
    } catch {
      throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
    }

    let json = null;
    try { json = await response.json(); } catch { /* not JSON */ }

    if (!response.ok || !json || json.success !== true) {
      const message = (json && json.message) || 'Something went wrong. Please try again.';
      throw new ApiError(message, response.status, json && json.errors);
    }
    return json;
  }

  // Escape text before placing it inside HTML.
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  // Only https links and site-relative paths are ever rendered as links.
  function safeUrl(url) {
    const value = String(url || '').trim();
    return /^https:\/\//i.test(value) || /^\/[^/]/.test(value) ? value : '';
  }

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // '2024-11-01' -> 'Nov 2024'
  function monthYear(date) {
    if (!date) return '';
    const [year, month] = String(date).split('-');
    return `${MONTHS[Number(month) - 1] || ''} ${year}`.trim();
  }
  function year(date) {
    return date ? String(date).slice(0, 4) : '';
  }
  function period(start, end, formatter) {
    const from = formatter(start);
    const to = end ? formatter(end) : 'Present';
    if (!from) return end ? to : '';
    return `${from} – ${to}`;
  }

  const STATUS_LABELS = {
    proposal: 'Proposal',
    in_progress: 'In progress',
    prototype: 'Academic prototype',
    completed: 'Completed'
  };

  function statusBadge(status) {
    const label = STATUS_LABELS[status] || 'In progress';
    const cls = STATUS_LABELS[status] ? status : 'in_progress';
    return `<span class="status status-${cls}">${esc(label)}</span>`;
  }

  function tagList(tags) {
    if (!Array.isArray(tags) || tags.length === 0) return '';
    return `<ul class="tags" aria-label="Technologies">${tags.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}</ul>`;
  }

  function projectCard(project) {
    const detailsUrl = `/project-details.html?slug=${encodeURIComponent(project.slug)}`;
    const image = safeUrl(project.image_path);
    const demo = safeUrl(project.demo_url);
    const repo = safeUrl(project.repository_url);

    const thumb = image
      ? `<img src="${esc(image)}" alt="Screenshot of ${esc(project.title)}" loading="lazy">`
      : `<div class="thumb-fallback" aria-hidden="true"><i class="bi bi-window-sidebar"></i><span>${esc(STATUS_LABELS[project.status] || 'Project')}</span></div>`;

    return `
      <article class="project-card">
        <div class="project-thumb">${thumb}</div>
        <div class="project-body">
          ${statusBadge(project.status)}
          <h3><a href="${detailsUrl}">${esc(project.title)}</a></h3>
          <p>${esc(project.summary)}</p>
          ${tagList(project.technologies)}
          <div class="project-links">
            <a href="${detailsUrl}" aria-label="Details of ${esc(project.title)}">Details <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
            ${demo ? `<a href="${esc(demo)}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${esc(project.title)} (opens in a new tab)">Visit site <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i></a>` : ''}
            ${repo ? `<a href="${esc(repo)}" target="_blank" rel="noopener noreferrer" aria-label="Source code of ${esc(project.title)} (opens in a new tab)">Code <i class="bi bi-github" aria-hidden="true"></i></a>` : ''}
          </div>
        </div>
      </article>`;
  }

  function stateBox(icon, message, isError) {
    return `<div class="state${isError ? ' state-error' : ''}" role="${isError ? 'alert' : 'status'}"><i class="bi ${icon}" aria-hidden="true"></i>${esc(message)}</div>`;
  }
  const emptyState = (message) => stateBox('bi-inbox', message, false);
  const errorState = (message) => stateBox('bi-exclamation-triangle', message, true);
  const loadingState = (message) =>
    `<div class="state" role="status"><div class="spinner-border spinner-border-sm text-secondary me-2" aria-hidden="true"></div>${esc(message || 'Loading…')}</div>`;

  function setText(selector, text) {
    document.querySelectorAll(selector).forEach((el) => { el.textContent = text; });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setText('[data-year]', String(new Date().getFullYear()));
  });

  window.Portfolio = {
    api, ApiError, esc, safeUrl, monthYear, year, period, STATUS_LABELS,
    statusBadge, tagList, projectCard, emptyState, errorState, loadingState, setText
  };
})();
