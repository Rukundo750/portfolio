// Home page: profile text and featured projects.
(function () {
  'use strict';
  const { api, safeUrl, projectCard, emptyState, errorState, loadingState } = window.Portfolio;

  async function loadProfile() {
    try {
      const { data } = await api('/profile');
      document.querySelectorAll('[data-profile]').forEach((el) => {
        const value = data[el.dataset.profile];
        if (value) el.textContent = value;
      });
      // The CV link only appears once the owner has set an approved CV file.
      const cv = safeUrl(data.cv_path);
      if (cv) {
        const link = document.getElementById('cvLink');
        link.href = cv;
        link.classList.remove('d-none');
      }
    } catch {
      // The page keeps its built-in text if the profile cannot be loaded.
    }
  }

  async function loadFeatured() {
    const box = document.getElementById('featuredProjects');
    box.innerHTML = `<div class="col-12">${loadingState('Loading projects…')}</div>`;
    try {
      let { data } = await api('/projects?featured=1');
      if (data.length === 0) ({ data } = await api('/projects'));
      if (data.length === 0) {
        box.innerHTML = `<div class="col-12">${emptyState('Projects will appear here soon.')}</div>`;
        return;
      }
      box.innerHTML = data.slice(0, 3)
        .map((p) => `<div class="col-md-6 col-lg-4">${projectCard(p)}</div>`)
        .join('');
    } catch (err) {
      box.innerHTML = `<div class="col-12">${errorState(err.message)}</div>`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    loadFeatured();
  });
})();
