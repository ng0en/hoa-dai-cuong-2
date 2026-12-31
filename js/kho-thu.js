// Lớp dữ liệu chạy thử: cài đặt nằm ở máy chủ trên máy, bài làm nằm trong trình duyệt, không đăng nhập.
import { caiDatMacDinh } from './cai-dat.js';
import { svTrong, docMay, ghiMay, lopMacDinh, cham } from './kho-chung.js';

const api = async (duong, o) => { const r = await fetch('api/' + duong, o); if (!r.ok) throw Object.assign(new Error('Lỗi máy chủ ' + r.status), { ma: r.status }); return r.json(); };
let lop = null, dm = [];
export async function khoiDong() { dm = await api('danh-muc').catch(() => []); lop = lopMacDinh(dm) || { nam: 'thu', id: 'thu' }; }
export const trangThai = () => ({ loai: 'thu', laGV: dm.length > 0 });
export const danhMuc = () => dm;
export const lopDangXem = () => lop;
export async function chonLop(nam, id) { lop = { nam, id }; ghiMay('hdc2:lop', lop); }
const duongLop = () => `${lop.nam}/${lop.id}`;
export const caiDat = () => api('cai-dat/' + duongLop()).catch(() => caiDatMacDinh());
export const luuCaiDat = d => api('cai-dat/' + duongLop(), { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) });
export const danhSach = () => api('danh-sach/' + duongLop());
export const dapAn = t => api(`dap-an/${duongLop()}/${t}`).catch(e => { if (e.ma === 403 || e.ma === 404) return null; throw e; });
const khoaSV = () => 'hdc2:sv:' + duongLop();
export const sv = () => ({ ...svTrong(), ...docMay(khoaSV()) });
export function suaSV(f) { const d = sv(); f(d); ghiMay(khoaSV(), d); return d; }
export async function nopBai(t, tl) { const k = await cham(t, tl); suaSV(d => { (d.nop[t] ||= []).push({ luc: new Date().toISOString(), tl, ...k }); delete d.nhap[t]; }); }
