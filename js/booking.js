/* =====================================================================
   DRUK HOMESTAY — booking.js
   Handles booking engine + contact form submission to Google Sheets
   (via the Apps Script Web App URL in admin/google-sheet-config.js).
   ===================================================================== */

(function () {
  const CFG = window.DRUK_CONFIG || {};

  const genBookingId = () =>
    'DRUK-' + Date.now().toString(36).toUpperCase() + '-' +
    Math.random().toString(36).slice(2, 5).toUpperCase();

  // Posts JSON to Apps Script. Uses no-cors as a graceful fallback so the
  // UX still confirms even if CORS headers aren't set on the endpoint.
  async function postToSheet(payload) {
    if (!CFG.WEB_APP_URL || CFG.WEB_APP_URL.indexOf('PASTE_') === 0) {
      console.warn('[Druk] WEB_APP_URL not configured — logging payload only.', payload);
      return { result: 'success', simulated: true };
    }
    try {
      await fetch(CFG.WEB_APP_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      return { result: 'success' };
    } catch (err) {
      console.error('[Druk] submission error', err);
      return { result: 'error', error: String(err) };
    }
  }

  /* ---------- BOOKING ENGINE ---------- */
  const bookingForm = document.querySelector('[data-booking-form]');
  if (bookingForm) {
    const msg = bookingForm.querySelector('.booking__msg');
    const ci = bookingForm.querySelector('[name=checkIn]');
    const co = bookingForm.querySelector('[name=checkOut]');

    // sensible date minimums
    const today = new Date().toISOString().split('T')[0];
    if (ci) ci.min = today;
    if (co) co.min = today;
    ci && ci.addEventListener('change', () => { if (co) co.min = ci.value; });

    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(bookingForm);
      if (!fd.get('checkIn') || !fd.get('checkOut')) {
        setMsg(msg, 'Please choose your arrival and departure dates.', 'err');
        return;
      }
      const btn = bookingForm.querySelector('button[type=submit]');
      const label = btn.textContent; btn.textContent = 'Sending…'; btn.disabled = true;

      const payload = {
        formType: 'booking',
        bookingId: genBookingId(),
        name: fd.get('name') || '',
        phone: fd.get('phone') || '',
        email: fd.get('email') || '',
        checkIn: fd.get('checkIn'),
        checkOut: fd.get('checkOut'),
        guests: fd.get('guests'),
        rooms: fd.get('rooms'),
        roomType: fd.get('roomType'),
        message: fd.get('message') || '',
        timestamp: new Date().toLocaleString()
      };

      const res = await postToSheet(payload);
      btn.textContent = label; btn.disabled = false;

      if (res.result === 'success') {
        bookingForm.reset();
        setMsg(msg, 'Thank you, ' + (payload.name || 'guest') +
          '. Your enquiry (' + payload.bookingId + ') has been received — Sonam Ji will be in touch shortly.', 'ok');
      } else {
        setMsg(msg, 'Something went wrong. Please WhatsApp us instead.', 'err');
      }
    });
  }

  /* ---------- CONTACT FORM ---------- */
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    const msg = contactForm.querySelector('.contact__msg');
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(contactForm);
      const btn = contactForm.querySelector('button[type=submit]');
      const label = btn.textContent; btn.textContent = 'Sending…'; btn.disabled = true;

      const payload = {
        formType: 'contact',
        name: fd.get('name') || '',
        email: fd.get('email') || '',
        phone: fd.get('phone') || '',
        subject: fd.get('subject') || '',
        message: fd.get('message') || '',
        timestamp: new Date().toLocaleString()
      };
      const res = await postToSheet(payload);
      btn.textContent = label; btn.disabled = false;
      if (res.result === 'success') {
        contactForm.reset();
        setMsg(msg, 'Thank you for writing to us. We will reply within 24 hours.', 'ok');
      } else {
        setMsg(msg, 'Could not send. Please email us directly.', 'err');
      }
    });
  }

  function setMsg(el, text, kind) {
    if (!el) return;
    el.textContent = text;
    el.className = (el.className.replace(/\b(ok|err)\b/g, '').trim()) + ' ' + kind;
  }
})();
