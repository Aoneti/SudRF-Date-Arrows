// ==UserScript==
// @name         СУДРФ: стрелки листания даты заседаний
// @namespace    https://jrs.sudrf.ru/
// @version      1.0
// @description  Добавляет кнопки назад/вперёд рядом с полем даты "Вывести список дел, назначенных на дату"
// @match        https://*.jrs.sudrf.ru/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const input = document.getElementById('H_date');
  if (!input || document.getElementById('tm-date-nav-prev')) return;

  const KEY_WK = 'tmSudrfSkipWeekends';
  const KEY_AUTO = 'tmSudrfAutoSubmit';
  const load = (k, def) => {
    try { const v = localStorage.getItem(k); return v === null ? def : v === '1'; }
    catch (e) { return def; }
  };
  const save = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) {} };

  const pad = n => String(n).padStart(2, '0');
  const fmt = d => pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear();

  function parse(str) {
    const m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/.exec(str || '');
    if (!m) return null;
    const d = new Date(+m[3], +m[2] - 1, +m[1]);
    return isNaN(d) ? null : d;
  }

  function submit() {
    const btn = document.querySelector('img[onclick*="hearing_list"]');
    if (btn) btn.click();
    else if (typeof window.hearing_list === 'function') window.hearing_list();
  }

  function shift(dir, week) {
    let d = parse(input.value) || new Date();
    d.setHours(0, 0, 0, 0);
    if (week) {
      d.setDate(d.getDate() + 7 * dir);
    } else {
      d.setDate(d.getDate() + dir);
      if (chkWk.checked) {
        while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + dir);
      }
    }
    setDate(d);
  }

  function setDate(d) {
    input.value = fmt(d);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    if (chkAuto.checked) submit();
  }

  function mkBtn(text, title, id) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.title = title;
    if (id) b.id = id;
    b.style.cssText = 'margin:0 2px;padding:0 6px;height:22px;cursor:pointer;font-size:12px;' +
      'border:1px solid #7f93a8;border-radius:3px;background:#e8edf3;color:#234;vertical-align:middle;';
    return b;
  }

  const prev = mkBtn('◀', 'Назад на день (Shift — на неделю)', 'tm-date-nav-prev');
  const next = mkBtn('▶', 'Вперёд на день (Shift — на неделю)', 'tm-date-nav-next');
  const today = mkBtn('Сегодня', 'Текущая дата');

  prev.addEventListener('click', e => { e.preventDefault(); shift(-1, e.shiftKey); });
  next.addEventListener('click', e => { e.preventDefault(); shift(1, e.shiftKey); });
  today.addEventListener('click', e => { e.preventDefault(); setDate(new Date()); });

  function mkChk(label, key, def) {
    const l = document.createElement('label');
    l.style.cssText = 'font-size:10px;margin-right:8px;white-space:nowrap;cursor:pointer;';
    const c = document.createElement('input');
    c.type = 'checkbox';
    c.checked = load(key, def);
    c.style.verticalAlign = 'middle';
    c.addEventListener('change', () => save(key, c.checked));
    l.appendChild(c);
    l.appendChild(document.createTextNode(' ' + label));
    return { label: l, chk: c };
  }

  const wk = mkChk('без вых.', KEY_WK, false);
  const au = mkChk('авто', KEY_AUTO, true);
  const chkWk = wk.chk;
  const chkAuto = au.chk;

  // Вставка: ◀ [дата] ▶ [Сегодня] + опции под полем
  input.parentNode.insertBefore(prev, input);
  input.insertAdjacentElement('afterend', next);
  next.insertAdjacentElement('afterend', today);

  const opts = document.createElement('div');
  opts.style.marginTop = '2px';
  opts.appendChild(wk.label);
  opts.appendChild(au.label);
  input.parentNode.appendChild(opts);

  // Стрелки ↑/↓ в поле даты
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { e.preventDefault(); shift(1, e.shiftKey); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); shift(-1, e.shiftKey); }
  });
})();