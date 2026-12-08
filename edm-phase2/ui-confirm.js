/* 统一确认弹窗：替代原生 confirm()，可截图、可断言 */
(function () {
  if (window.uiConfirm) return;
  var style = document.createElement('style');
  style.textContent = [
    '.ui-confirm-back{position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;z-index:10000;padding:20px}',
    '.ui-confirm{width:min(420px,100%);background:#fff;border:1px solid #e2e8f0;border-radius:12px;box-shadow:0 24px 60px rgba(15,23,42,.25);overflow:hidden}',
    '.ui-confirm-h{padding:14px 16px 6px;font-size:14px;font-weight:700;color:#0f172a}',
    '.ui-confirm-b{padding:4px 16px 16px;color:#475569;font-size:12.5px;line-height:1.7}',
    '.ui-confirm-f{display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid #e2e8f0;background:#f8fafc}',
    '.ui-confirm-f button{height:30px;padding:0 12px;border-radius:7px;border:1px solid #e2e8f0;background:#fff;color:#334155;font-size:12px;cursor:pointer}',
    '.ui-confirm-f button.danger{background:#dc2626;border-color:#dc2626;color:#fff}',
    '.ui-confirm-f button:hover{filter:brightness(.97)}'
  ].join('');
  document.head.appendChild(style);

  window.uiConfirm = function (opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var back = document.createElement('div');
      back.className = 'ui-confirm-back';
      var card = document.createElement('div');
      card.className = 'ui-confirm';
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-modal', 'true');

      var h = document.createElement('div'); h.className = 'ui-confirm-h'; h.textContent = opts.title || '确认操作';
      var b = document.createElement('div'); b.className = 'ui-confirm-b'; b.textContent = opts.message || '';
      var f = document.createElement('div'); f.className = 'ui-confirm-f';
      var cancel = document.createElement('button'); cancel.className = 'ui-cancel'; cancel.textContent = opts.cancelText || '取消';
      var ok = document.createElement('button'); ok.className = 'ui-ok' + (opts.danger ? ' danger' : ''); ok.textContent = opts.confirmText || '确认';
      f.appendChild(cancel); f.appendChild(ok);
      card.appendChild(h); card.appendChild(b); card.appendChild(f);
      back.appendChild(card);

      function close(v) {
        back.remove();
        document.removeEventListener('keydown', onKey);
        resolve(v);
      }
      function onKey(e) { if (e.key === 'Escape') close(false); }
      cancel.onclick = function () { close(false); };
      ok.onclick = function () { close(true); };
      back.addEventListener('click', function (e) { if (e.target === back) close(false); });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(back);
    });
  };
})();
