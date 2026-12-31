// Các trang của giảng viên.
import { h, html, so, ngay, choO } from './dom.js';
import { chamCau } from './cham.js';
import { hanMacDinh } from './cai-dat.js';
import { docDanhSach } from './danh-sach.js';
import { khoaHoc, nganHang } from './kho-chung.js';
import { trangPhien } from './man-chieu.js';
import { TRANG_THAI } from './diem-danh.js';

const caoNhat = ds => Math.max(...ds.map(x => x.diem));
export async function trangGV(kho, trang, veLai) {
  const that = kho.trangThai().loai === 'gv', DM = kho.danhMuc(), l = kho.lopDangXem(), kh = await khoaHoc();
  if (!DM.length) return [h('h1', {}, 'Bảng điều khiển giảng viên'), that ? nhap(kho, veLai) : h('p', {}, 'Chưa có lớp nào. Nhập danh sách lớp bằng cong-cu/nhap-danh-sach.mjs.')];
  const nam = DM.find(n => n.nam === l.nam), lop = nam.lop.find(x => x.id === l.id);
  const doi = async (n, id) => { await kho.chonLop(n, id); veLai(); };
  const cac = [['', 'Cài đặt'], ...(that ? [['diem-danh', 'Điểm danh'], ['diem', 'Bảng điểm'], ['thong-ke', 'Thống kê quiz']] : []), ['lop', 'Danh sách lớp']];
  if (!cac.some(([k]) => k === (trang || ''))) trang = '';
  const ve = { '': caiDatTuan, 'diem-danh': trangPhien, diem: bangDiem, 'thong-ke': thongKe, lop: danhSach }[trang || ''] || caiDatTuan;
  return [h('h1', {}, 'Bảng điều khiển giảng viên'), !that && h('div', { class: 'bao' }, h('p', {}, 'Bản chạy thử trên máy, chưa có đăng nhập. Lớp chọn ở đây cũng là lớp mà các trang sinh viên đang hiện.')),
    h('div', { class: 'o', style: 'max-width:620px' },
      h('label', {}, 'Năm học', h('select', { onchange: e => doi(e.target.value, DM.find(n => n.nam === e.target.value).lop[0].id) }, DM.map(n => h('option', { value: n.nam, selected: n === nam }, n.nam)))),
      h('label', {}, 'Lớp học phần', h('select', { onchange: e => doi(l.nam, e.target.value) }, nam.lop.map(x => h('option', { value: x.id, selected: x === lop }, `${x.id} (${x.siSo} sinh viên)`))))),
    h('nav', { class: 'the-con', 'aria-label': 'Mục giảng viên' }, cac.map(([k, t]) => h('a', { href: '#/giang-vien' + (k && '/' + k), 'aria-current': (trang || '') === k && 'page' }, t))),
    await ve({ kho, kh, lop, that, veLai, nam })];
}

async function caiDatTuan({ kho, kh }) {
  const cd = await kho.caiDat(), bao = h('span', { role: 'status' });
  const the = kh.tuan.map(t => {
    const c = cd[t.so], o = {};
    const f = (ten, k, e) => h('label', {}, ten, o[k] = e);
    const e = h('section', { class: 'gv-tuan', 'data-tuan': t.so }, h('h3', {}, `Tuần ${t.so}. ${t.chuDe}`), h('div', { class: 'o' },
      f('Ngày học', 'ngayHoc', h('input', { type: 'date', value: c.ngayHoc || '', onchange: () => { if (o.ngayHoc.value) o.quizHan.value = choO(hanMacDinh(o.ngayHoc.value)); } })),
      f('Hạn nộp quiz (tự đặt 22:00 hôm trước)', 'quizHan', h('input', { type: 'datetime-local', value: choO(c.quizHan) })),
      f('Số lần nộp quiz', 'quizLan', h('input', { type: 'number', min: 1, max: 20, value: c.quizLan })),
      f('Quiz đang mở', 'quizMo', h('input', { type: 'checkbox', checked: c.quizMo })),
      f('Đáp án bài tập', 'dapAn', h('select', {}, [['an', 'Ẩn'], ['mo_theo_lich', 'Mở theo lịch'], ['mo', 'Mở ngay']].map(([v, x]) => h('option', { value: v, selected: v === c.dapAn }, x)))),
      f('Mở đáp án lúc (khi chọn mở theo lịch)', 'dapAnTu', h('input', { type: 'datetime-local', value: choO(c.dapAnTu) }))));
    const iso = x => x.value ? new Date(x.value).toISOString() : null;
    return { t: t.so, e, doc: () => ({ ngayHoc: o.ngayHoc.value || null, quizMo: o.quizMo.checked, quizHan: iso(o.quizHan), quizLan: +o.quizLan.value, dapAn: o.dapAn.value, dapAnTu: iso(o.dapAnTu) }) };
  });
  const noi = (t, loi) => { bao.className = loi ? 'loi' : ''; bao.textContent = t; };
  const luu = async () => {
    const d = Object.fromEntries(the.map(x => [x.t, x.doc()]));
    for (const x of the) {
      if (d[x.t].dapAn === 'mo_theo_lich' && !d[x.t].dapAnTu) return noi(`Tuần ${x.t}: chọn thời điểm mở đáp án.`, 1);
      if (!Number.isInteger(d[x.t].quizLan) || d[x.t].quizLan < 1 || d[x.t].quizLan > 20) return noi(`Tuần ${x.t}: số lần nộp phải từ 1 đến 20.`, 1);
    }
    noi('Đang lưu…'); try { await kho.luuCaiDat(d); noi('Đã lưu.'); } catch (e) { console.error(e); noi('Chưa lưu được. Kiểm tra mạng rồi thử lại.', 1); }
  };
  return [h('h2', {}, 'Cài đặt theo tuần'), the.map(x => x.e), h('div', { class: 'hang' }, h('button', { type: 'button', class: 'nut', onclick: luu }, 'Lưu cài đặt'), bao)];
}

const bang = (dau, hang) => h('div', { class: 'bang' }, h('table', {}, h('thead', {}, h('tr', {}, dau.map(x => h('th', {}, x)))), h('tbody', {}, hang.map(r => h('tr', {}, r.map(x => h('td', {}, x ?? '')))))));

async function bangDiem({ kho, kh, lop }) {
  const ds = (await kho.bangDiem()).filter(s => !s.nghi), tuan = kh.tuan.map(t => t.so), soMuc = kh.tuan.reduce((s, t) => s + (t.soMuc || 0), 0);
  const diem = (s, t) => s.nop[t]?.length ? caoNhat(s.nop[t]) : null;
  const xuat = () => {
    const o = x => { const s = String(x ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const dong = [['MSSV', 'Họ lót', 'Tên', 'Lớp sinh viên', ...kh.tuan.map(t => `Quiz tuần ${t.so} (/${t.soCau})`), ...tuan.map(t => `Chuyên cần tuần ${t}`), 'Số mục đã đọc'], ...ds.map(s => [s.mssv, s.ho, s.ten, s.lopSV, ...tuan.map(t => diem(s, t)), ...tuan.map(t => TRANG_THAI[s.cc[t]?.trangThai]), s.soDoc])];
    const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + dong.map(r => r.map(o).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })), download: `diem-${lop.id}.csv` });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  return [h('h2', {}, 'Bảng điểm'), h('p', { class: 'mo' }, 'Điểm quiz lấy lần cao nhất, tính lại từ bài làm mỗi khi mở trang. Ô quiz trống là chưa nộp; ô chuyên cần trống là lớp chưa điểm danh tuần đó. Chưa có cột tổng vì chưa đặt tỉ trọng.'),
    h('p', {}, h('button', { type: 'button', class: 'nut phu', onclick: xuat }, 'Tải bảng điểm (CSV)')),
    bang(['STT', 'MSSV', 'Họ và tên', ...kh.tuan.map(t => `Quiz ${t.so} (/${t.soCau})`), ...tuan.map(t => `Tuần ${t}`), 'Đã đọc'], ds.map((s, i) => [String(i + 1), s.mssv, `${s.ho} ${s.ten}`, ...tuan.map(t => diem(s, t) === null ? '' : so(diem(s, t))), ...tuan.map(t => TRANG_THAI[s.cc[t]?.trangThai]), `${s.soDoc}/${soMuc}`]))];
}

async function thongKe({ kho, kh }) {
  const ds = (await kho.bangDiem()).filter(s => !s.nghi), nh = await nganHang(), khung = h('div', { 'aria-live': 'polite' });
  const chon = h('select', { onchange: () => ve() }, kh.tuan.map(t => h('option', { value: t.so }, `Tuần ${t.so}. ${t.chuDe}`)));
  const thanh = (n, tong) => { const p = Math.round(n / tong * 100); return h('span', { class: 'tl' + (p < 50 ? ' thap' : '') }, `${p}% đúng (${n}/${tong})`, p < 50 ? ', cần giảng kĩ' : ''); };
  function ve() {
    const t = +chon.value, nop = ds.filter(s => s.nop[t]?.length), dau = nop.map(s => s.nop[t][0].tl), N = nop.length;
    khung.replaceChildren(h('p', { class: 'mo' }, `${N}/${ds.length} em đã nộp. Tỉ lệ tính theo lần nộp đầu tiên của mỗi em.`), ...(!N ? [] : nh.filter(q => q.tuan === t).map((q, i) => {
      const dem = f => dau.filter(tl => f(chamCau(q, tl[q.id]))).length;
      return h('section', { class: 'cau' }, h('p', { class: 'de' }, h('strong', {}, `Câu ${i + 1}. `), html(q.de)),
        q.loai === 'dung_sai' ? h('ol', { type: 'a' }, q.y.map((y, j) => h('li', { style: 'margin-bottom:10px' }, html(y), h('br'), thanh(dem(k => k.y[j]), N))))
          : q.loai === 'tu_luan_hoan_thanh' ? h('ul', {}, nop.map(s => [s, s.nop[t].map(x => String(x.tl[q.id] ?? '').trim()).filter(Boolean).pop()]).filter(x => x[1]).map(([s, x]) => h('li', { style: 'margin-bottom:8px' }, x, h('span', { class: 'mo nho' }, ` (${s.ho} ${s.ten})`))))
            : h('p', {}, thanh(dem(k => k.dung), N)));
    })));
  }
  ve(); return [h('h2', {}, 'Thống kê quiz'), h('p', {}, h('label', { class: 'hang' }, 'Xem ', chon)), khung];
}

async function danhSach({ kho, lop, that, veLai }) {
  const ds = await kho.danhSach();
  const go = s => { let hoi = false; const n = h('button', { type: 'button', class: 'nut phu be', onclick: async () => {
    if (!hoi) { hoi = true; n.textContent = 'Bấm lần nữa để gỡ'; return; }
    n.disabled = true; try { await kho.goGhep(s.ma); veLai(); } catch (e) { console.error(e); n.disabled = false; n.textContent = 'Chưa gỡ được, thử lại'; }
  } }, 'Gỡ'); return n; };
  const goc = that && kho.khoaLop(), anhEm = that ? kho.lopAnhEm().filter(l => l.L !== goc) : [];
  const doiLop = s => { const n = h('select', { 'aria-label': `Lớp học thực tế của ${s.ho} ${s.ten}`, onchange: async () => {
    n.disabled = true; try { await kho.datHocCung(s.ma, n.value); } catch (e) { console.error(e); n.value = s.hocCung || ''; alert('Chưa lưu được, thử lại.'); } n.disabled = false;
  } }, h('option', { value: '' }, 'Lớp này'), anhEm.map(l => h('option', { value: l.L, selected: l.L === s.hocCung }, l.id))); return n; };
  return [h('h2', {}, `Danh sách lớp (${lop.siSo})`), h('p', { class: 'mo nho' }, `${lop.truong}. ${lop.hocPhan}.${lop.batDau ? ` Từ ${ngay(lop.batDau)} đến ${ngay(lop.ketThuc)}.` : ''}`, h('br'), lop.lich.split('||').map(x => x.trim()).join(' | ')),
    that && h('p', {}, `${ds.filter(s => s.daGhep).length} em đã đăng nhập. Nếu em nào ghép nhầm hoặc đổi tài khoản, bấm Gỡ để em ấy đăng nhập lại; điểm vẫn giữ.`),
    anhEm.length > 0 && h('p', {}, 'Cột "Học cùng lớp" chỉ dùng cho em đổi hẳn: hạn quiz và lịch mở đáp án của em theo lớp mới, điểm vẫn ở lớp này. Em chỉ thỉnh thoảng học lớp khác thì không cần chọn.'),
    bang(['STT', 'MSSV', 'Họ và tên', 'Ngày sinh', 'Lớp sinh viên', 'Khóa', ...(anhEm.length ? ['Học cùng lớp'] : []), ...(that ? ['Tài khoản Google', ''] : [])],
      ds.map((s, i) => [String(i + 1), s.mssv, `${s.ho} ${s.ten}${s.nghi ? ' (không còn trong danh sách)' : ''}`, ngay(s.ngaySinh), s.lopSV, 'K' + s.khoa, ...(anhEm.length ? [doiLop(s)] : []), ...(that ? [s.daGhep, s.daGhep && go(s)] : [])])),
    that && nhap(kho, veLai)];
}

let hangDoi = Promise.resolve(); // nhập lần lượt: đáp án và danh sách lớp phụ thuộc nhau
function nhap(kho, veLai) {
  const bao = h('ul', { role: 'status' }), dong = (t, loi) => bao.append(h('li', { class: loi && 'loi' }, t));
  const xuLi = f => async e => {
    const o = e.target, files = [...o.files]; o.disabled = true;
    await (hangDoi = hangDoi.then(async () => { for (const x of files) try { await f(x); } catch (er) { console.error(er); dong(`${x.name}: ${er.code ? 'chưa ghi được lên Firebase (' + er.code + ')' : er.message}`, 1); } }));
    o.disabled = false; o.value = '';
  };
  return h('section', {}, h('h2', {}, 'Nhập dữ liệu'), h('div', { class: 'o' },
    h('label', {}, 'Danh sách lớp (.xlsx của Phòng Đào tạo, chọn được nhiều file)', h('input', { type: 'file', accept: '.xlsx', multiple: true, onchange: xuLi(async x => {
      const l = await docDanhSach(new Uint8Array(await x.arrayBuffer())), r = await kho.nhapLop(l);
      dong(`${l.namHoc}, ${l.id}: ${r.so} sinh viên, ${r.moi ? 'lớp mới' : 'đã cập nhật'}${r.nghi ? `, ${r.nghi} em không còn trong danh sách` : ''}.`);
    }) })),
    h('label', {}, 'Đáp án bài tập (rieng/dap-an-tuan-….json)', h('input', { type: 'file', accept: '.json', multiple: true, onchange: xuLi(async x => {
      const t = x.name.match(/^dap-an-tuan-([1-9])/)?.[1]; if (!t) throw new Error('tên file phải có dạng dap-an-tuan-1.json');
      const d = JSON.parse(await x.text());
      if (!Object.keys(d).length || !Object.entries(d).every(([k, v]) => k.startsWith(`t${t}-`) && typeof v === 'string')) throw new Error('nội dung file không đúng');
      const n = await kho.napDapAn(t, d); dong(`Đáp án tuần ${t}: ${Object.keys(d).length} mục, ${n ? `đã chép vào ${n} lớp` : 'sẽ tự chép khi bạn nhập lớp'}.`);
    }) }))), bao, h('button', { type: 'button', class: 'nut phu', onclick: veLai }, 'Tải lại trang này'));
}
