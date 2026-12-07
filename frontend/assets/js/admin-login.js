// Admin sign-in page.
(function () {
  'use strict';
  const { api, esc } = window.Portfolio;

  function showAlert(message) {
    document.getElementById('loginAlert').innerHTML = message
      ? `<div class="alert alert-danger">${esc(message)}</div>`
      : '';
  }

  document.addEventListener('DOMContentLoaded', async () => {
    // Already signed in? Go straight to the dashboard.
    try {
      await api('/admin/me');
      window.location.replace('/admin/dashboard.html');
      return;
    } catch { /* not signed in: show the form */ }

    const form = document.getElementById('loginForm');
    const button = document.getElementById('loginButton');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      showAlert('');
      const email = form.elements.email.value.trim();
      const password = form.elements.password.value;
      if (!email || !password) {
        showAlert('Please enter your email address and password.');
        return;
      }

      button.disabled = true;
      button.textContent = 'Signing in…';
      try {
        await api('/admin/login', { method: 'POST', body: { email, password } });
        window.location.replace('/admin/dashboard.html');
      } catch (err) {
        form.elements.password.value = '';
        showAlert(err.message);
        button.disabled = false;
        button.textContent = 'Sign in';
      }
    });
  });
})();
