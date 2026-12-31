import { chayThu } from './cau-hinh.js';
import { khoaHoc, nganHang, noiDungTuan, cauTuan } from './kho-chung.js';
import { trangGV } from './giang-vien.js';
import { trangDiemDanh } from './quet-ma.js';
import { ganMoPhong } from './mo-phong.js';
import { sangISO } from './danh-sach.js';
import { h, tho, so, ngayGio, ngay } from './dom.js';
import { veCau } from './cau.js';
import { chamCau, daTraLoi, xao } from './cham.js';
import { quizNhanBai, quizCongBo, quizHetHan, daMoDapAn } from './cai-dat.js';

const chinh = document.getElementById('chinh'), dau = document.getElementById('dau'), chan = document.getElementById('chan');
let kho;
const tenLop = () => { const l = kho.lopDangXem(); return !l || l.nam === 'thu' ? '' : `${l.id}, năm học ${l.nam}`; };

function veDau(trang) {
  const m = (d, t, k) => h('a', { href: d, 'aria-current': trang === k && 'page' }, t);
  dau.replaceChildren(h('div', { class: 'dau-trong' }, h('a', { class: 'ten-web', href: '#/' }, 'Hóa đại cương 2'),
    CAN_VAO.includes(kho.trangThai().loai) ? null : h('nav', { class: 'chinh', 'aria-label': 'Mục chính' }, m('#/', 'Các tuần', 'nha'), m('#/on-tap', 'Ôn tập', 'on'), kho.trangThai().loai === 'sv' ? m('#/diem-danh', 'Điểm danh', 'dd') : null, kho.trangThai().laGV ? m('#/giang-vien', 'Giảng viên', 'gv') : null)));
  const tt = kho.trangThai();
  chan.replaceChildren(...(tt.email ? [h('p', {}, tt.ten ? `${tt.ten}, ` : '', tt.email), h('button', { type: 'button', class: 'nut phu be', onclick: () => kho.dangXuat() }, 'Đăng xuất')] : []));
}
const CAN_VAO = ['chua-dang-nhap', 'chua-ghep'];

// ---------- Đăng nhập ----------
function trangDangNhap() {
  const bao = h('p', { class: 'loi', role: 'alert' });
  // Google chặn đăng nhập trong trình duyệt nhúng của Zalo, Facebook, Messenger, Instagram.
  const nhung = /Zalo|FBAN|FBAV|FB_IAB|Instagram|; wv\)/i.test(navigator.userAgent);
  const nut = h('button', { type: 'button', class: 'nut', onclick: async () => {
    bao.textContent = ''; nut.disabled = true;
    try { await kho.dangNhap(); } catch (e) {
      console.error(e); nut.disabled = false;
      bao.textContent = { 'auth/popup-blocked': 'Trình duyệt đã chặn cửa sổ đăng nhập. Cho phép cửa sổ bật lên rồi bấm lại.', 'auth/popup-closed-by-user': 'Cửa sổ đăng nhập đã đóng trước khi xong. Bấm lại để thử.', 'auth/cancelled-popup-request': '',
        'auth/network-request-failed': 'Không có mạng. Kiểm tra kết nối rồi bấm lại.', 'auth/unauthorized-domain': 'Địa chỉ web này chưa được thêm vào Firebase (Authentication, mục Authorized domains).' }[e.code] ?? `Chưa đăng nhập được (${e.code || 'lỗi lạ'}). Thử lại sau.`;
    }
  } }, 'Đăng nhập bằng Google');
  return h('div', { class: 'quiz' }, h('h1', {}, 'Đọc trước, làm quiz, rồi đến lớp'), h('p', {}, 'Đăng nhập để đọc bài, làm quiz và lưu điểm. Dùng tài khoản Google cá nhân; lần đầu em nhập thêm MSSV và ngày sinh.'),
    nhung && h('div', { class: 'bao' }, h('p', {}, 'Em đang mở web bên trong một ứng dụng khác nên Google sẽ không cho đăng nhập. Bấm nút menu của ứng dụng, chọn mở bằng Chrome hoặc Safari.')), nut, bao);
}
function trangGhep() {
  const bao = h('p', { class: 'loi', role: 'alert' }), o1 = h('input', { type: 'text', autocomplete: 'off', inputmode: 'decimal', placeholder: '52.01.106.000' }), o2 = h('input', { type: 'text', autocomplete: 'bday', placeholder: '25/01/2008' });
  const nut = h('button', { class: 'nut' }, 'Xác nhận');
  return h('form', { class: 'quiz', onsubmit: async e => {
    e.preventDefault(); const ns = sangISO(o2.value);
    if (!o1.value.trim()) { bao.textContent = 'Nhập MSSV của em.'; o1.focus(); return; }
    if (!ns) { bao.textContent = 'Nhập ngày sinh theo dạng ngày/tháng/năm, ví dụ 25/01/2008.'; o2.focus(); return; }
    bao.textContent = ''; nut.disabled = true;
    try { if (await kho.ghep(o1.value, ns)) return dinhTuyen(); bao.textContent = 'Không ghép được. Kiểm tra lại MSSV và ngày sinh; nếu đã đúng, có thể em chưa có trong danh sách lớp hoặc MSSV này đã ghép với tài khoản khác. Báo giảng viên để được gỡ.'; }
    catch (er) { console.error(er); bao.textContent = 'Chưa kết nối được. Kiểm tra mạng rồi thử lại.'; }
    nut.disabled = false;
  } }, h('h1', {}, 'Em là ai trong danh sách lớp?'), h('p', {}, `Tài khoản ${kho.trangThai().email} sẽ gắn với MSSV này từ nay về sau.`), h('div', { class: 'o' }, h('label', {}, 'MSSV', o1), h('label', {}, 'Ngày sinh', o2)), h('p', {}), nut, bao);
}

// ---------- Dữ liệu dẫn xuất ----------
const caoNhat = ds => ds.reduce((a, b) => b.diem > a.diem ? b : a);
// Câu sai chỉ vào sổ sau khi quiz tuần đó đã công bố đáp án, để không lộ câu nào sai giữa các lần làm.
async function capNhatSoSai(cd) {
  const nh = await nganHang();
  return kho.suaSV(d => {
    for (const [t, ds] of Object.entries(d.nop)) {
      if (!cd[t] || !quizCongBo(cd[t], ds.length)) continue;
      for (const q of nh) if (q.tuan === +t && q.loai !== 'tu_luan_hoan_thanh' && !d.sai[q.id]
        && ds.some(n => !chamCau(q, n.tl[q.id]).dung)) d.sai[q.id] = { lien: 0, xong: false };
    }
  });
}
const conSai = d => Object.keys(d.sai).filter(k => !d.sai[k].xong);

// Em học lại hoặc học nhiều lớp thì chọn được lớp; đa số chỉ có một lớp nên không hiện gì.
function chonLopSV() {
  const ds = kho.danhMuc().flatMap(n => n.lop.map(x => [n.nam, x.id])), l = kho.lopDangXem();
  return kho.trangThai().loai === 'sv' && ds.length > 1 && h('label', { class: 'hang' }, 'Lớp ', h('select', { onchange: async e => { await kho.chonLop(...ds[e.target.value]); dinhTuyen(); } }, ds.map(([n, i], k) => h('option', { value: k, selected: n === l.nam && i === l.id }, `${i}, ${n}`))));
}

// ---------- Trang chủ ----------
async function trangChu() {
  const [kh, cd] = [await khoaHoc(), await kho.caiDat()];
  const d = await capNhatSoSai(cd), nSai = conSai(d).length;
  const nhac = kh.tuan.filter(t => { const c = cd[t.so]; return c.quizHan && quizNhanBai(c, 0) && !(d.nop[t.so] || []).length; })
    .sort((a, b) => Date.parse(cd[a.so].quizHan) - Date.parse(cd[b.so].quizHan))[0];
  return [h('h1', {}, 'Đọc trước, làm quiz, rồi đến lớp'), h('p', { class: 'mo' }, tenLop()), chonLopSV(),
    nhac && h('div', { class: 'bao' }, h('p', {}, `Quiz tuần ${nhac.so} đóng lúc ${ngayGio(cd[nhac.so].quizHan)}. `, h('a', { href: `#/quiz/${nhac.so}` }, 'Làm quiz'))),
    nSai > 0 && h('div', { class: 'bao' }, h('p', {}, `Sổ câu sai còn ${nSai} câu. `, h('a', { href: '#/on-tap/so-sai' }, 'Làm lại'))),
    h('ol', { class: 'tuan-ds' }, kh.tuan.map(t => {
      const c = cd[t.so], nop = d.nop[t.so] || [], doc = Object.keys(d.doc).filter(k => k.startsWith(t.so + '/')).length;
      const pt = t.coLiThuyet ? Math.min(100, Math.round(doc / t.soMuc * 100)) : 0;
      return h('li', { class: 'tuan-the', 'data-tuan': t.so },
        h('div', { class: 'ong', role: 'img', 'aria-label': `Đã đọc ${pt}%` }, h('i', { style: `height:${pt}%` })),
        h('div', {}, h('h2', {}, `Tuần ${t.so}. ${t.chuDe}`), t.cauHoi && h('p', { class: 'mo' }, t.cauHoi),
          h('dl', {}, c.ngayHoc && [h('dt', {}, 'Buổi học'), h('dd', {}, ngay(c.ngayHoc))],
            h('dt', {}, 'Lí thuyết'), h('dd', {}, t.coLiThuyet ? `đã đọc ${doc}/${t.soMuc} mục` : 'đang soạn'),
            h('dt', {}, 'Quiz'), h('dd', {}, nop.length ? `${so(caoNhat(nop).diem)}/${t.soCau} điểm` : !c.quizMo ? 'chưa mở' : quizHetHan(c) ? 'đã đóng' : c.quizHan ? `đóng lúc ${ngayGio(c.quizHan)}` : 'đang mở')),
          h('div', { class: 'hang' }, t.coLiThuyet && h('a', { class: 'nut be', href: `#/tuan/${t.so}` }, 'Đọc bài'),
            h('a', { class: 'nut be' + (t.coLiThuyet ? ' phu' : ''), href: `#/quiz/${t.so}` }, 'Quiz'),
            t.soBai && h('a', { class: 'nut be phu', href: `#/tuan/${t.so}/bai-tap` }, 'Bài tập'))));
    }))];
}

// ---------- Trang đọc ----------
const LOAI = { 'cau-chuyen': 'Câu chuyện', 'li-thuyet': 'Lí thuyết', meo: 'Dành cho người dạy' };
function veBai(b, da, c) {
  const tt = kho.sv().bai[b.id];
  const nut = (k, t) => { const n = h('button', { type: 'button', class: 'nut phu be', 'aria-pressed': String(tt === k), 'data-k': k, onclick: () => {
    const moi = kho.suaSV(d => { d.bai[b.id] === k ? delete d.bai[b.id] : d.bai[b.id] = k; }).bai[b.id];
    n.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.k === moi)));
  } }, t); return n; };
  return h('article', { class: 'bai', id: b.id },
    h('div', { class: 'bai-dau' }, h('h3', {}, b.muc ? `Bài ${b.ma}` : `Thảo luận ${b.ma}`, b.ten ? [b.muc ? '. ' : '. ', tho(b.ten)] : null), b.muc && h('span', { class: 'muc-do' }, `mức ${b.muc}`)),
    tho(b.html), b.muc && h('div', { class: 'hang' }, nut('xong', 'Đã làm'), nut('chua', 'Chưa chắc')),
    da?.[b.id] ? h('details', {}, h('summary', {}, b.muc ? 'Xem đáp án' : 'Xem gợi ý'), tho(da[b.id]))
      : h('p', { class: 'khoa' }, c.dapAn === 'mo_theo_lich' && c.dapAnTu && !daMoDapAn(c) ? `Đáp án mở lúc ${ngayGio(c.dapAnTu)}.` : 'Đáp án mở sau buổi học.'));
}
async function trangDoc(t, p) {
  const [nd, cd] = [await noiDungTuan(t), await kho.caiDat()];
  const da = daMoDapAn(cd[t]) ? await kho.dapAn(t) : null;
  chinh.dataset.tuan = t;
  const ds = [{ so: null, ten: 'Mở đầu' }, ...nd.phan], baiTap = p === 'bai-tap';
  const i = baiTap ? -1 : Math.max(0, ds.findIndex(x => x.so === (p || null))), ph = ds[i];
  const duong = x => `#/tuan/${t}${x.so ? '/' + x.so : ''}`, nhan = x => [/^\d/.test(x.so || '') ? x.so + '. ' : '', tho(x.ten)];
  const ml = h('details', { open: matchMedia('(min-width:900px)').matches }, h('summary', {}, `Mục lục tuần ${t}`),
    h('ol', {}, ds.map(x => h('li', {}, h('a', { href: duong(x), 'aria-current': x === ph && 'page' }, nhan(x)))),
      h('li', {}, h('a', { href: `#/tuan/${t}/bai-tap`, 'aria-current': baiTap && 'page' }, 'Tất cả bài tập')), h('li', {}, h('a', { href: `#/quiz/${t}` }, `Quiz tuần ${t}`))));
  let than;
  if (baiTap) {
    const bai = nd.phan.flatMap(x => x.muc).flatMap(m => m.bai || []).filter(b => b.muc), khung = h('div', { 'aria-live': 'polite' });
    const loc = h('select', { onchange: () => ve() }, [['', 'Mọi bài'], ['1', 'Mức 1: áp dụng trực tiếp'], ['2', 'Mức 2: kết hợp hai bước'], ['3', 'Mức 3: bài toán thực tế'], ['4', 'Mức 4: nâng cao'], ['chua', 'Bài đánh dấu chưa chắc'], ['moi', 'Bài chưa làm']].map(([v, x]) => h('option', { value: v }, x)));
    const ve = () => { const tt = kho.sv().bai, v = loc.value, r = bai.filter(b => !v || (v === 'chua' ? tt[b.id] === 'chua' : v === 'moi' ? !tt[b.id] : b.muc === +v));
      khung.replaceChildren(h('p', { class: 'mo nho' }, `${r.length} bài`), ...r.map(b => veBai(b, da, cd[t]))); };
    ve(); than = [h('h1', {}, `Bài tập tuần ${t}`), h('label', { class: 'hang', style: 'font-family:var(--ui)' }, 'Hiện ', loc), khung];
  } else if (!ph.so) than = [h('h1', {}, nd.tieuDe), tho(nd.moDau)];
  else than = [h('h1', {}, nhan(ph)), ph.muc.map(m => {
    const k = `${t}/${m.ma}`, doc = !!kho.sv().doc[k];
    const n = h('button', { type: 'button', class: 'nut phu be', 'aria-pressed': String(doc), onclick: () => { const x = !!kho.suaSV(d => { d.doc[k] ? delete d.doc[k] : d.doc[k] = 1; }).doc[k]; n.setAttribute('aria-pressed', String(x)); n.textContent = x ? '✓ Đã đọc' : 'Đánh dấu đã đọc'; } }, doc ? '✓ Đã đọc' : 'Đánh dấu đã đọc');
    return h('section', { class: 'muc ' + m.loai }, LOAI[m.loai] && h('p', { class: 'nhan' }, `${m.ten ? m.ma + ' ' : ''}${LOAI[m.loai]}`),
      m.ten && h('h2', {}, LOAI[m.loai] ? tho(m.ten.replace(/^(Câu chuyện|Lí thuyết): (.)/, (_, a, c) => c.toUpperCase())) : [m.ma + ' ', tho(m.ten)]),
      tho(m.html), (m.bai || []).map(b => veBai(b, da, cd[t])), m.loai !== 'tham-khao' && h('p', { class: 'da-doc' }, n));
  })];
  const tr = ds[i - 1], s = ds[i + 1];
  return h('div', { class: 'doc-luoi' }, h('nav', { class: 'muc-luc', 'aria-label': 'Mục lục' }, ml), h('div', { class: 'noi-dung' }, than,
    !baiTap && h('div', { class: 'truoc-sau' }, tr ? h('a', { class: 'nut phu', href: duong(tr) }, '← Phần trước') : h('span'), s ? h('a', { class: 'nut', href: duong(s) }, 'Phần sau →') : h('a', { class: 'nut', href: `#/quiz/${t}` }, 'Làm quiz'))));
}

// ---------- Quiz ----------
async function trangQuiz(t) {
  const [cau, cd, kh] = [await cauTuan(t), await kho.caiDat(), await khoaHoc()];
  chinh.dataset.tuan = t;
  const c = cd[t], tuan = kh.tuan.find(x => x.so === t), khung = h('div', { class: 'quiz' });
  const d0 = () => kho.sv(), nop = () => d0().nop[t] || [];
  const dauTrang = () => [h('h1', {}, `Quiz tuần ${t}: ${tuan.chuDe}`), h('p', { class: 'mo' }, tuan.coLiThuyet ? 'Em đọc lí thuyết tuần này trên web trước khi làm. ' : '', `Đọc thêm, không bắt buộc: ${tuan.doc}. `, c.quizHan ? `Đóng lúc ${ngayGio(c.quizHan)}. ` : '', `Được nộp ${c.quizLan} lần, lấy điểm cao nhất.`)];

  function ketQua(moiNop) {
    const ds = nop(), n = ds.length, con = c.quizLan - n, cb = quizCongBo(c, n);
    const tot = n ? caoNhat(ds) : null;
    khung.replaceChildren(...dauTrang(), 
      tot ? h('div', { class: 'cau', role: 'status' }, h('p', { class: 'mo' }, moiNop ? 'Đã nộp. Điểm cao nhất của em:' : 'Điểm cao nhất của em:'), h('p', { class: 'diem' }, `${so(tot.diem)}/${tot.toiDa}`),
        h('p', { class: 'mo' }, ds.map((x, i) => `Lần ${i + 1}: ${so(x.diem)}`).join(' · ')),
        !cb && h('p', {}, c.quizHan ? 'Đáp án và giải thích hiện sau hạn nộp.' : `Đáp án và giải thích hiện khi em dùng hết ${c.quizLan} lần làm.`),
        quizNhanBai(c, n) && h('button', { type: 'button', class: 'nut', onclick: () => { lam(); scrollTo(0, 0); } }, `Làm lại (còn ${con} lần)`))
        : h('div', { class: 'bao' }, h('p', {}, !c.quizMo ? 'Quiz này chưa mở.' : 'Quiz đã hết hạn nộp và em chưa nộp bài. Em vẫn xem được đáp án để ôn.')),
      ...(cb && (tot || quizHetHan(c)) ? [h('h2', {}, tot ? 'Bài làm điểm cao nhất và giải thích' : 'Đáp án và giải thích'), ...cau.map((q, i) => veCau(q, { stt: i + 1, tl: tot?.tl[q.id], khoa: true, hien: true }))] : []));
  }
  function lam() {
    let nh = d0().nhap[t];
    if (!nh) nh = kho.suaSV(d => { d.nhap[t] = { tl: {}, thuTu: Object.fromEntries(cau.filter(q => q.phuong_an).map(q => [q.id, xao(q.phuong_an.length)])) }; }).nhap[t];
    const tl = { ...nh.tl }, bao = h('p', { class: 'loi', role: 'alert' });
    const thieu = () => cau.map((q, i) => daTraLoi(q, tl[q.id]) ? 0 : i + 1).filter(Boolean);
    let hoi = false;
    const nut = h('button', { type: 'button', class: 'nut', onclick: async () => {
      if (!quizNhanBai(c, nop().length)) { ketQua(); return; }
      const m = thieu();
      if (m.length && !hoi) { hoi = true; bao.textContent = `Còn câu ${m.join(', ')} chưa trả lời đủ. Bấm lần nữa nếu em vẫn muốn nộp.`; nut.textContent = 'Vẫn nộp'; return; }
      nut.disabled = true; nut.textContent = 'Đang nộp…'; bao.textContent = '';
      try { await kho.nopBai(t, tl); } catch (e) { console.error(e.cause || e); nut.disabled = false; nut.textContent = 'Nộp bài'; bao.textContent = e.message; return; }
      ketQua(true); scrollTo(0, 0); chinh.focus({ preventScroll: true });
    } }, 'Nộp bài');
    khung.replaceChildren(...dauTrang(), ...cau.map((q, i) => veCau(q, { stt: i + 1, tl: tl[q.id], thuTu: nh.thuTu[q.id], doi: v => { tl[q.id] = v; hoi = false; bao.textContent = ''; nut.textContent = 'Nộp bài'; kho.suaSV(d => { d.nhap[t].tl = tl; }); } })),
      bao, h('div', { class: 'hang' }, nut, h('span', { class: 'mo nho' }, 'Bài làm dở được tự lưu trên máy này.')));
  }
  const n = nop().length;
  quizNhanBai(c, n) && (!n || d0().nhap[t]) ? lam() : ketQua();
  return khung;
}

// ---------- Ôn tập ----------
async function trangOn(che) {
  const [cd, nh] = [await kho.caiDat(), await nganHang()];
  let d = await capNhatSoSai(cd);
  const khung = h('div', { class: 'quiz' });
  const daQua = nh.filter(q => q.loai !== 'tu_luan_hoan_thanh' && quizCongBo(cd[q.tuan], (d.nop[q.tuan] || []).length));
  if (!che) return khung.append(h('h1', {}, 'Ôn tập'),
    h('h2', {}, 'Sổ câu sai'), h('p', {}, conSai(d).length ? `Còn ${conSai(d).length} câu. Làm đúng một câu 2 lần liên tiếp thì câu đó rời sổ.` : 'Chưa có câu nào. Câu làm sai trong quiz sẽ vào đây sau khi quiz công bố đáp án.'),
    conSai(d).length ? h('a', { class: 'nut', href: '#/on-tap/so-sai' }, 'Làm lại câu sai') : '',
    h('h2', {}, 'Ôn tổng hợp'), h('p', {}, daQua.length ? `Rút ngẫu nhiên 10 câu từ ${new Set(daQua.map(q => q.tuan)).size} tuần đã công bố đáp án.` : 'Mở khi có ít nhất một quiz đã công bố đáp án.'),
    daQua.length ? h('a', { class: 'nut', href: '#/on-tap/tong-hop' }, 'Bắt đầu ôn') : ''), khung;

  const soSai = che === 'so-sai', nguon = soSai ? nh.filter(q => conSai(d).includes(q.id)) : daQua;
  const ds = xao(nguon.length).slice(0, 10).map(i => nguon[i]); let i = 0, dung = 0;
  const ve = () => {
    const q = ds[i], tieuDe = h('h1', {}, soSai ? 'Sổ câu sai' : 'Ôn tổng hợp');
    if (!q) return khung.replaceChildren(tieuDe, h('p', {}, ds.length ? `Xong lượt này: đúng ${dung}/${ds.length} câu.${soSai ? ` Sổ còn ${conSai(kho.sv()).length} câu.` : ''}` : 'Không có câu nào để làm.'), h('a', { class: 'nut', href: '#/on-tap' }, 'Về trang ôn tập'));
    let tl; const thuTu = q.phuong_an && xao(q.phuong_an.length);
    khung.dataset.tuan = q.tuan;
    const bao = h('p', { class: 'loi', role: 'alert' });
    khung.replaceChildren(tieuDe, h('p', { class: 'mo' }, `Câu ${i + 1}/${ds.length}, tuần ${q.tuan}`), veCau(q, { thuTu, doi: v => { tl = v; } }), bao,
      h('button', { type: 'button', class: 'nut', onclick: () => {
        if (!daTraLoi(q, tl)) { bao.textContent = 'Em trả lời đủ rồi hãy kiểm tra.'; return; }
        const ok = chamCau(q, tl).dung; if (ok) dung++;
        const moi = kho.suaSV(x => { const s = x.sai[q.id]; if (s && !s.xong) { s.lien = ok ? s.lien + 1 : 0; s.xong = s.lien >= 2; } else if (!ok) x.sai[q.id] = { lien: 0, xong: false }; }).sai[q.id];
        const tiep = h('button', { type: 'button', class: 'nut', onclick: () => { i++; ve(); scrollTo(0, 0); } }, i + 1 < ds.length ? 'Câu tiếp' : 'Kết thúc');
        khung.replaceChildren(tieuDe, h('p', { class: 'mo' }, `Câu ${i + 1}/${ds.length}, tuần ${q.tuan}`), veCau(q, { thuTu, tl, khoa: true, hien: true }),
          moi && h('p', { role: 'status' }, moi.xong ? 'Câu này đã rời sổ câu sai.' : ok ? 'Đúng thêm một lần nữa thì câu này rời sổ.' : 'Câu này nằm trong sổ câu sai.') || '', tiep); tiep.focus();
      } }, 'Kiểm tra'));
  };
  ve(); return khung;
}

// ---------- Định tuyến ----------
let luot = 0;
async function dinhTuyen() {
  const l = ++luot, [, a, b, c] = location.hash.split('/');
  veDau({ 'on-tap': 'on', 'giang-vien': 'gv', 'diem-danh': 'dd' }[a] || (a ? '' : 'nha'));
  delete chinh.dataset.tuan;
  let ra;
  try {
    const t = +b, loai = kho.trangThai().loai;
    ra = loai === 'chua-dang-nhap' ? trangDangNhap() : loai === 'chua-ghep' ? trangGhep()
      : loai === 'gv' && !kho.lopDangXem() ? await trangGV(kho, b, dinhTuyen)
      : loai === 'sv' && !kho.lopDangXem() ? h('div', {}, h('h1', {}, 'Em chưa có lớp nào'), h('p', {}, 'Tài khoản đã ghép nhưng em không còn trong danh sách lớp nào. Báo giảng viên kiểm tra giúp.'))
      : !a ? await trangChu() : a === 'tuan' ? await trangDoc(t, c) : a === 'quiz' && [1, 2, 3, 4].includes(t) ? await trangQuiz(t)
      : a === 'on-tap' ? await trangOn(b) : a === 'diem-danh' && loai === 'sv' ? await trangDiemDanh(kho) : a === 'giang-vien' && kho.trangThai().laGV ? await trangGV(kho, b, dinhTuyen) : h('p', {}, 'Không có trang này. ', h('a', { href: '#/' }, 'Về trang chủ'));
  } catch (e) { console.error(e); ra = h('div', {}, h('h1', {}, 'Chưa tải được trang'), h('p', {}, 'Kiểm tra kết nối mạng rồi tải lại trang.'), h('a', { href: '#/' }, 'Về trang chủ')); }
  if (l !== luot) return;
  chinh.replaceChildren(...[ra].flat(3).filter(Boolean));
  ganMoPhong(chinh);
  document.title = (chinh.querySelector('h1')?.textContent || 'Trang') + ' | Hóa đại cương 2';
  scrollTo(0, 0);
}
addEventListener('hashchange', () => { if (kho) dinhTuyen().then(() => chinh.focus({ preventScroll: true })); });
addEventListener('hdc2:loi-luu', () => { document.getElementById('bao-loi').textContent = 'Chưa lưu được tiến độ lên hệ thống. Web sẽ thử lại khi em thao tác tiếp.'; });
try {
  const k = await import(chayThu ? './kho-thu.js' : './kho-firebase.js');
  await k.khoiDong(() => dinhTuyen()); kho = k; dinhTuyen();
} catch (e) {
  console.error(e); chinh.replaceChildren(h('h1', {}, 'Chưa kết nối được'), h('p', {}, 'Kiểm tra mạng rồi tải lại trang.'), h('button', { type: 'button', class: 'nut', onclick: () => location.reload() }, 'Tải lại'));
}
