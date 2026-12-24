/* Safara website forms: sends every request to Supabase (table safara_web_requests). */
(function () {
  var SUPABASE_URL = 'https://vzamezqwqbcvbbgxziix.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_eKB61dptiNfT7J8jsyaOmA_mHfH012Z';
  var SUBMIT = /^(See price|Book a cold lane|Plan my trip|Request rail space|Get a prepaid label|Book a collection|Get a label|Get a UK label|Join the waitlist|Request a call|Send message|Send report|Subscribe|Send me a code|Send request)$/;
  var CONTACT = /phone|email|whatsapp/i;

  function box(btn) {
    var c = btn.parentElement, d = 0;
    while (c && d < 5 && !c.querySelector('input,select,textarea')) { c = c.parentElement; d++; }
    return c;
  }
  function labelOf(el) {
    var l = el.closest('label');
    var t = l ? l.childNodes[0] && l.childNodes[0].textContent : '';
    t = (t || el.getAttribute('aria-label') || el.placeholder || el.name || el.id || 'field').trim();
    return t;
  }
  function visible(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
  function note(btn, text, ok) {
    var n = btn.parentElement.querySelector('.sf-form-note');
    if (!n) { n = document.createElement('p'); n.className = 'sf-form-note'; n.setAttribute('role', 'status'); btn.insertAdjacentElement('afterend', n); }
    n.textContent = text;
    n.style.cssText = 'margin:8px 0 0;font:600 14px/1.4 "DM Sans",sans-serif;color:' + (ok ? '#166534' : '#991B1B') + ';background:' + (ok ? '#DFF3E4' : '#FDE2E2') + ';padding:8px 12px;border-radius:10px;grid-column:1 / -1;flex-basis:100%';
  }
  function collect(c) {
    var fields = {}, contact = '';
    c.querySelectorAll('input,select,textarea').forEach(function (el) {
      if (!visible(el) || el.type === 'radio' || el.type === 'checkbox' || el.type === 'hidden') return;
      var v = (el.value || '').trim(); if (!v) return;
      var k = labelOf(el); fields[k] = v.slice(0, 500);
      if (CONTACT.test(k) || el.type === 'email' || el.type === 'tel') contact = contact || v;
    });
    return { fields: fields, contact: contact };
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('button,a');
    if (!btn) return;
    var label = btn.textContent.trim().replace(/\s+/g, ' ');
    if (!SUBMIT.test(label)) return;
    var c = box(btn); if (!c) return;
    e.preventDefault(); e.stopPropagation();
    if (btn.dataset.sending) return;
    var data = collect(c);
    if (!Object.keys(data.fields).length) { note(btn, 'Please fill in the form first.', false); return; }
    if (!data.contact) {
      if (!c.querySelector('.sf-contact')) {
        var wrap = document.createElement('label');
        wrap.className = 'sf-contact';
        wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;font:700 13px "DM Sans",sans-serif;grid-column:1 / -1;flex-basis:100%;margin-top:8px';
        wrap.appendChild(document.createTextNode('Your phone or WhatsApp number'));
        var inp = document.createElement('input'); inp.type = 'tel'; inp.autocomplete = 'tel';
        inp.style.cssText = 'padding:14px;border:1px solid #C9D2DD;border-radius:12px;font:400 16px "DM Sans",sans-serif';
        wrap.appendChild(inp); btn.insertAdjacentElement('beforebegin', wrap); inp.focus();
      }
      note(btn, 'Add a phone or WhatsApp number so we can reply, then press the button again.', false);
      return;
    }
    if (SUPABASE_URL.indexOf('__') === 0) { note(btn, 'Thanks. Online requests open soon. Please message us on WhatsApp for now.', true); return; }
    btn.dataset.sending = '1';
    var page = (btn.closest('.sf-page') || {}).id || '';
    fetch(SUPABASE_URL + '/rest/v1/safara_web_requests', {
      method: 'POST',
      headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
      body: JSON.stringify({ form: label, page: page.replace(/^p-/, ''), fields: data.fields, contact: data.contact.slice(0, 200), page_url: location.href.slice(0, 500) })
    }).then(function (r) {
      delete btn.dataset.sending;
      if (!r.ok) throw new Error(r.status);
      note(btn, 'Thank you. We have your request and will reply on WhatsApp or email shortly.', true);
    }).catch(function () {
      delete btn.dataset.sending;
      note(btn, 'Sorry, that did not send. Please try again or message us on WhatsApp.', false);
    });
  }, true);
})();
