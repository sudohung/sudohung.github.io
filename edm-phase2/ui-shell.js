/* M1–M5 统一导航：所有原型页面共用同一套左侧导航 */
(function () {
  var NAV = [
    { group: 'M1–M3' },
    { href: 'm1-editor.html', label: 'M1 编辑器', key: 'm1' },
    { href: 'm2-template-asset.html', label: 'M2 模板 / 素材', key: 'm2' },
    { href: 'm3-segment.html', label: 'M3 人群', key: 'm3' },
    { group: '触发器域' },
    { href: 'm4-trigger.html', label: 'M4 触发器', key: 'm4' },
    { href: 'event-admin.html', label: '事件管理', key: 'event' },
    { href: 'object-admin.html', label: '对象管理', key: 'object' },
    { href: 'object-variable-admin.html', label: '对象变量', key: 'object-variable' },
    { href: 'object-status-admin.html', label: '对象状态', key: 'object-status' },
    { group: '变量域' },
    { href: 'm5-variable.html', label: 'M5 变量管理', key: 'm5' },
    { href: 'variable-admin.html', label: '邮件变量', key: 'variable' },
    { href: 'index.html', label: '原型首页', key: 'index' }
  ];

  function currentKey() {
    var p = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var map = {
      'm1-editor.html': 'm1',
      'm2-template-asset.html': 'm2',
      'm3-segment.html': 'm3',
      'm4-trigger.html': 'm4',
      'event-admin.html': 'event',
      'object-admin.html': 'object',
      'object-variable-admin.html': 'object-variable',
      'object-status-admin.html': 'object-status',
      'm5-variable.html': 'm5',
      'variable-admin.html': 'variable',
      'variable-api-demo.html': 'variable',
      'index.html': 'index'
    };
    return map[p] || '';
  }

  function render() {
    var rail = document.querySelector('aside.rail');
    if (!rail) return;
    var active = currentKey();
    var html = '<div class="logo"><span class="mark">XP</span><b>营销二期</b></div>';
    NAV.forEach(function (it) {
      if (it.group) {
        html += '<div class="group">' + it.group + '</div>';
      } else {
        html += '<a' + (it.key === active ? ' class="active"' : '') + ' href="' + it.href + '">' + it.label + '</a>';
      }
    });
    html += '<div class="foot">M5 · 统一变量域</div>';
    rail.innerHTML = html;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }

  // 统一导航在窄屏下可滚动
  var style = document.createElement('style');
  style.textContent = 'aside.rail{overflow-y:auto}aside.rail .logo{flex:0 0 auto}'+
    '.toast{position:fixed;right:20px;bottom:22px;z-index:9999;display:flex;flex-direction:column;gap:8px}'+
    '.toast>div{background:#0f172a;color:#fff;padding:9px 13px;border-radius:8px;font-size:12px;box-shadow:0 10px 30px #0003}'+
    '.toast>div.ok{background:#15803d}.toast>div.warn{background:#b45309}';
  document.head.appendChild(style);
})();
