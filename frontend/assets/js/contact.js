// Contact page: client-side validation, then POST /api/contact.
// The server validates everything again.
(function () {
  'use strict';
  const { api, esc } = window.Portfolio;

  const FIELDS = ['name', 'email', 'subject', 'message'];
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validate(values) {
    const errors = {};
    if (!values.name) errors.name = 'Please enter your name.';
    if (!values.email) errors.email = 'Please enter your email address.';
    else if (!EMAIL_PATTERN.test(values.email)) errors.email = 'Please provide a valid email address.';
    if (!values.subject) errors.subject = 'Please enter a subject.';
    if (!values.message) errors.message = 'Please write your message.';
    else if (values.message.length < 10) errors.message = 'Message must be at least 10 characters.';
    return errors;
  }

  function showErrors(form, errors) {
    for (const field of FIELDS) {
      const input = form.elements[field];
      const message = errors[field] || '';
      input.classList.toggle('is-invalid', Boolean(message));
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      document.getElementById(`${field}Error`).textContent = message;
    }
    const first = FIELDS.find((f) => errors[f]);
    if (first) form.elements[first].focus();
  }

  function showAlert(type, message) {
    const box = document.getElementById('formAlert');
    box.innerHTML = message
      ? `<div class="alert alert-${type} d-flex gap-2" role="status"><i class="bi ${type === 'success' ? 'bi-check-circle' : 'bi-exclamation-triangle'}" aria-hidden="true"></i><div>${esc(message)}</div></div>`
      : '';
    if (message) box.focus();
  }

  async function loadContactDetails() {
    try {
      const { data } = await api('/profile');
      if (data.location_public) document.getElementById('contactLocation').textContent = data.location_public;
      if (data.email_public) {
        const link = document.getElementById('contactEmail');
        link.textContent = data.email_public;
        link.href = `mailto:${data.email_public}`;
        document.getElementById('contactEmailRow').classList.remove('d-none');
      }
      if (data.phone_public) {
        const link = document.getElementById('contactPhone');
        link.textContent = data.phone_public;
        link.href = `tel:${data.phone_public.replace(/[^0-9+]/g, '')}`;
        document.getElementById('contactPhoneRow').classList.remove('d-none');
      }
    } catch { /* optional details; the form still works */ }
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadContactDetails();

    const form = document.getElementById('contactForm');
    const button = document.getElementById('sendButton');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      showAlert('', '');

      const values = {};
      for (const field of FIELDS) values[field] = form.elements[field].value.trim();
      values.website = form.elements.website.value;

      const errors = validate(values);
      showErrors(form, errors);
      if (Object.keys(errors).length) return;

      button.disabled = true;
      button.textContent = 'Sending…';
      try {
        await api('/contact', { method: 'POST', body: values });
        form.reset();
        showAlert('success', 'Thank you. Your message has been sent and I will reply as soon as I can.');
      } catch (err) {
        // Show server-side field errors next to the fields when available.
        const fieldErrors = {};
        for (const e of err.errors || []) if (FIELDS.includes(e.field)) fieldErrors[e.field] = e.message;
        if (Object.keys(fieldErrors).length) showErrors(form, fieldErrors);
        showAlert('danger', err.message);
      } finally {
        button.disabled = false;
        button.textContent = 'Send message';
      }
    });
  });
})();
