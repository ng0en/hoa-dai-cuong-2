// Cấu hình Firebase của project hoa-dai-cuong-2 (Console > Project settings > Your apps).
// Các giá trị này không phải mật khẩu: dữ liệu được bảo vệ bằng quy tắc Firestore.
export const firebaseConfig = {
  apiKey: 'AIzaSyCJ4FG92E3Xju2RcxSfBMNu2edcpGlpgtI',
  authDomain: 'hoa-dai-cuong-2.firebaseapp.com',
  projectId: 'hoa-dai-cuong-2',
  storageBucket: 'hoa-dai-cuong-2.firebasestorage.app',
  messagingSenderId: '924642700247',
  appId: '1:924642700247:web:d206c9c08a304e0a3e7992',
};

const trenMay = ['localhost', '127.0.0.1'].includes(location.hostname), co = new URLSearchParams(location.search);
export const giaLap = trenMay && co.has('gia-lap');         // ?gia-lap: dùng bộ giả lập Firebase trên máy
export const chayThu = !giaLap && (!firebaseConfig || (trenMay && co.has('thu'))); // ?thu: bỏ qua Firebase
