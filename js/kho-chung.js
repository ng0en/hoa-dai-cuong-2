// Phần chung của hai lớp dữ liệu: kho-thu.js (chạy thử trên máy) và kho-firebase.js.
// Hai file phải có cùng bộ hàm; giao diện không cần biết đang dùng cái nào.
import { chamBai } from './cham.js';
const nho = new Map();
const tep = u => { if (!nho.has(u)) nho.set(u, fetch(u).then(r => { if (!r.ok) throw new Error('Không tải được ' + u); return r.json(); }).catch(e => { nho.delete(u); throw e; })); return nho.get(u); };
export const khoaHoc = () => tep('du-lieu/khoa-hoc.json');
export const noiDungTuan = t => tep(`du-lieu/tuan-${t}.json`);
export const nganHang = () => tep('du-lieu/quiz.json');
export const cauTuan = async t => (await nganHang()).filter(q => q.tuan === +t);
export const cham = async (t, tl) => { const r = chamBai(await cauTuan(t), tl); return { diem: r.diem, toiDa: r.toiDa }; };
export const svTrong = () => ({ doc: {}, bai: {}, nhap: {}, nop: {}, sai: {} });
export const docMay = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export const ghiMay = (k, d) => localStorage.setItem(k, JSON.stringify(d));
// Lớp xem lần trước nếu còn, không thì lớp đầu tiên của năm học mới nhất.
export function lopMacDinh(dm) {
  const l = docMay('hdc2:lop');
  if (l && dm.some(n => n.nam === l.nam && n.lop.some(x => x.id === l.id))) return { nam: l.nam, id: l.id };
  return dm[0]?.lop[0] ? { nam: dm[0].nam, id: dm[0].lop[0].id } : null;
}
