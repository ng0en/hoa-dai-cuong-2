// Chấm quiz. Hàm thuần, không đụng tới giao diện.
export const THANG_DUNG_SAI = [0, 0.1, 0.25, 0.5, 1];

// Nhận dấu phẩy hoặc dấu chấm thập phân, dấu trừ −, khoảng trắng nhóm nghìn. Không hiểu thì trả null.
export function docSo(s) {
  const t = String(s ?? '').replace(/[\s\u00a0\u202f]/g, '').replace(/[−–]/g, '-').replace(',', '.');
  return /^[-+]?\d+(\.\d+)?(e[-+]?\d+)?$/i.test(t) ? Number(t) : null;
}
export function chamCau(q, tl) {
  switch (q.loai) {
    case 'dung_sai': {
      const y = q.dap_an.map((d, i) => (tl?.[i] ?? null) === d);
      const n = y.filter(Boolean).length;
      return { diem: THANG_DUNG_SAI[n], dung: n === 4, y };
    }
    case 'tra_loi_ngan': {
      const x = docSo(tl);
      const dung = x !== null && Math.abs(x - q.dap_an) <= q.sai_so_tuong_doi * Math.abs(q.dap_an) + 1e-9;
      return { diem: +dung, dung };
    }
    case 'trac_nghiem': return { diem: +(tl === q.dap_an), dung: tl === q.dap_an };
    case 'tu_luan_hoan_thanh': { const dung = !!String(tl ?? '').trim(); return { diem: +dung, dung }; }
  }
  throw new Error('Loại câu lạ: ' + q.loai);
}
export const chamBai = (cau, tl) => {
  const kq = Object.fromEntries(cau.map(q => [q.id, chamCau(q, tl[q.id])]));
  return { kq, diem: Math.round(Object.values(kq).reduce((s, k) => s + k.diem, 0) * 100) / 100, toiDa: cau.length };
};
export const daTraLoi = (q, tl) => q.loai === 'dung_sai' ? [0, 1, 2, 3].every(i => typeof tl?.[i] === 'boolean')
  : q.loai === 'trac_nghiem' ? Number.isInteger(tl) : !!String(tl ?? '').trim();
export function xao(n) {
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
