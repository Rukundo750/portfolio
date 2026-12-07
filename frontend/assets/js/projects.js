// Projects page: all published projects.
(function () {
  'use strict';
  const { api, projectCard, emptyState, errorState, loadingState } = window.Portfolio;

  document.addEventListener('DOMContentLoaded', async () => {
    const box = document.getElementById('projectList');
    box.innerHTML = `<div class="col-12">${loadingState('Loading projects…')}</div>`;
    try {
      const { data } = await api('/projects');
      box.innerHTML = data.length
        ? data.map((p) => `<div class="col-md-6 col-lg-4">${projectCard(p)}</div>`).join('')
        : `<div class="col-12">${emptyState('No projects have been published yet. Please check back soon.')}</div>`;
    } catch (err) {
      box.innerHTML = `<div class="col-12">${errorState(err.message)}</div>`;
    }
  });
})();
