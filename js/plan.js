/* Reparte las lecciones pendientes entre hoy y la fecha de cada examen. */
(function (root) {
  'use strict';

  const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const toKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return toKey(d); };
  const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);

  /* Devuelve [{date, lessons:[], exams:[bloque], review:[bloque], late}] */
  function build(lessons, dates, done, today) {
    const pending = lessons.filter(l => !done[l.id] || done[l.id] === today);
    const groups = {};
    Object.keys(dates).forEach(b => { (groups[dates[b]] = groups[dates[b]] || []).push(b); });
    const days = {};
    const day = date => (days[date] = days[date] || { date, lessons: [], exams: [], review: [], late: false });
    let cursor = today;
    Object.keys(groups).sort().forEach(examDate => {
      const blocks = groups[examDate];
      if (examDate < today) return;
      day(examDate).exams.push(...blocks);
      const queue = pending.filter(l => blocks.includes(l.block));
      let free = diffDays(cursor, examDate);
      if (free <= 0) {
        const d = day(today);
        d.lessons.push(...queue);
        d.late = queue.length > 0;
      } else {
        if (free > 1) { day(addDays(examDate, -1)).review.push(...blocks); free -= 1; }
        let i = 0;
        for (let n = 0; n < free; n++) {
          const size = Math.ceil((queue.length - i) / (free - n));
          const d = day(addDays(cursor, n));
          d.lessons.push(...queue.slice(i, i + size));
          i += size;
        }
      }
      if (examDate > cursor) cursor = examDate;
    });
    day(today);
    return Object.keys(days).sort().map(k => days[k]);
  }

  const api = { build, toDate, toKey, addDays, diffDays };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.P = api;
})(typeof window !== 'undefined' ? window : globalThis);
