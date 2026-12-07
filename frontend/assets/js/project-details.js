// Project details page: /project-details.html?slug=...
(function () {
  'use strict';
  const { api, esc, safeUrl, statusBadge, tagList, STATUS_LABELS, errorState, emptyState, loadingState } = window.Portfolio;

  function block(title, text) {
    if (!text) return '';
    return `<div class="detail-block"><h2>${esc(title)}</h2><p>${esc(text)}</p></div>`;
  }

  function render(project) {
    const image = safeUrl(project.image_path);
    const demo = safeUrl(project.demo_url);
    const repo = safeUrl(project.repository_url);

    document.title = `${project.title} – Rukundo Ishimwe François`;
    document.getElementById('projectHeader').innerHTML = `
      <h1>${esc(project.title)}</h1>
      <p>${esc(project.summary)}</p>`;

    const main = [
      image ? `<img class="detail-image" src="${esc(image)}" alt="Screenshot of ${esc(project.title)}">` : '',
      block('The problem', project.problem),
      block('The solution', project.solution),
      block('My role', project.role)
    ].join('');

    const links = [
      demo ? `<a class="btn btn-primary w-100" href="${esc(demo)}" target="_blank" rel="noopener noreferrer">Visit site <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i><span class="visually-hidden">(opens in a new tab)</span></a>` : '',
      repo ? `<a class="btn btn-outline-primary w-100" href="${esc(repo)}" target="_blank" rel="noopener noreferrer">View code <i class="bi bi-github" aria-hidden="true"></i><span class="visually-hidden">(opens in a new tab)</span></a>` : ''
    ].filter(Boolean).join('');

    document.getElementById('projectBody').innerHTML = `
      <div class="row g-5">
        <div class="col-lg-8">
          ${main || emptyState('More details about this project will be added soon.')}
        </div>
        <div class="col-lg-4">
          <aside class="detail-aside" aria-label="Project facts">
            <section>
              <h2>Status</h2>
              ${statusBadge(project.status)}
            </section>
            ${project.technologies.length ? `<section><h2>Technologies</h2>${tagList(project.technologies)}</section>` : ''}
            ${links ? `<section><h2>Links</h2><div class="d-grid gap-2">${links}</div></section>` : ''}
          </aside>
        </div>
      </div>`;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const body = document.getElementById('projectBody');
    const slug = new URLSearchParams(window.location.search).get('slug');
    if (!slug) {
      body.innerHTML = errorState('No project was selected. Go back to the projects page and choose one.');
      return;
    }
    body.innerHTML = loadingState('Loading project…');
    try {
      const { data } = await api(`/projects/${encodeURIComponent(slug)}`);
      render(data);
    } catch (err) {
      document.getElementById('projectHeader').innerHTML = '<h1>Project not available</h1>';
      body.innerHTML = errorState(err.status === 404
        ? 'This project could not be found. It may have been removed or is not published yet.'
        : err.message);
    }
  });
})();
