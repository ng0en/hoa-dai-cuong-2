// Vẽ một câu quiz. Dùng cho bài quiz, sổ câu sai và ôn tập.
import { h, so, html } from './dom.js';
import { chamCau, docSo } from './cham.js';

const DS = b => b ? 'Đúng' : 'Sai';
const nhanKQ = d => h('b', { class: d ? 'd' : 's' }, d ? '✓ Làm đúng.' : '✗ Chưa đúng.');

// tt: { stt, tl, thuTu, khoa, hien, doi(tl) }
export function veCau(q, tt) {
  let tl = tt.tl; const ten = `${q.id}-${tt.stt ?? 'on'}`;
  const doi = v => { tl = v; tt.doi?.(v); };
  const kq = tt.hien ? chamCau(q, tl) : null;
  const de = h('legend', { class: 'de' }, tt.stt ? h('strong', { style: 'font-family:var(--ui)' }, `Câu ${tt.stt}. `) : null, html(q.de));
  const than = [];
  if (q.loai === 'dung_sai') {
    q.y.forEach((y, i) => than.push(h('div', { class: 'y', role: 'radiogroup', 'aria-label': `Ý ${'abcd'[i]}` },
      h('div', { class: 'de' }, `${'abcd'[i]}) `, html(y)),
      h('div', { class: 'chon2' }, [true, false].map(v => h('label', {}, h('input', { type: 'radio', name: `${ten}-${i}`, checked: tl?.[i] === v, disabled: tt.khoa,
        onchange: () => { const m = [0, 1, 2, 3].map(j => tl?.[j] ?? null); m[i] = v; doi(m); } }), h('span', {}, DS(v))))),
      kq && h('div', { class: 'kq' }, nhanKQ(kq.y[i]), ` Nhận định này ${DS(q.dap_an[i]).toLowerCase()}. `, html(q.giai_thich[i] === 'Đúng.' ? '' : q.giai_thich[i])))));
  } else if (q.loai === 'trac_nghiem') {
    (tt.thuTu || q.phuong_an.map((_, i) => i)).forEach((goc, i) => than.push(h('label', { class: 'pa' },
      h('input', { type: 'radio', name: ten, checked: tl === goc, disabled: tt.khoa, onchange: () => doi(goc) }),
      h('span', {}, `${'ABCD'[i]}. `, html(q.phuong_an[goc]), kq && goc === q.dap_an ? h('b', { style: 'color:var(--dung)' }, ' ✓ đáp án') : null))));
  } else if (q.loai === 'tra_loi_ngan') {
    const doc = h('span', { class: 'nho mo', 'aria-live': 'polite' });
    const o = h('input', { type: 'text', class: 'so', inputmode: 'decimal', autocomplete: 'off', value: tl ?? '', disabled: tt.khoa, 'aria-label': `Đáp số (${q.don_vi})`, oninput: () => { doi(o.value); xem(); } });
    const xem = () => { const x = docSo(o.value); doc.textContent = !o.value.trim() ? '' : x === null ? 'Chưa đọc được số này. Ví dụ cách nhập: 1,48' : `Máy đọc là ${so(x)}`; };
    than.push(h('div', { class: 'hang' }, tt.khoa ? null : h('button', { type: 'button', class: 'nut phu be', 'aria-label': 'Đổi dấu âm dương',
      onclick: () => { o.value = /^\s*[-−]/.test(o.value) ? o.value.replace(/^\s*[-−]/, '') : '−' + o.value; doi(o.value); xem(); o.focus(); } }, '±'), o, html(q.don_vi)), doc);
    if (!tt.khoa) xem();
  } else than.push(h('textarea', { maxlength: 2000, disabled: tt.khoa, 'aria-label': 'Câu trả lời', placeholder: 'Có trả lời là đủ điểm. Giảng viên đọc để biết lớp vướng chỗ nào.', oninput: e => doi(e.target.value) }, tl ?? ''));
  if (kq && q.loai !== 'dung_sai' && q.loai !== 'tu_luan_hoan_thanh') than.push(h('div', { class: 'kq' }, nhanKQ(kq.dung),
    q.loai === 'tra_loi_ngan' ? [' Đáp số: ', so(q.dap_an), ' ', html(q.don_vi), '.'] : null, h('p', {}, html(q.giai_thich))));
  return h('div', { class: 'cau' }, h('fieldset', {}, de, than));
}
