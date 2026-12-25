/* Máy vẽ tay cho app Vô Thanh. Mực xanh và bút đỏ là hai mảnh của chữ, bút chì là phần phụ, bút dạ vàng là chỗ cần nhớ.
   H(id, câu chốt, hàm vẽ, {w,h}); trong hàm vẽ, f.s('lời') mở một bước mới. */
const HINH = {}, GIST = {};
const H = (id, gist, fn, o) => { HINH[id] = Object.assign(fn, o); GIST[id] = gist; };
/* biểu tượng nhỏ, vẽ quanh gốc (0,0) trong ô 44 x 44 */
const BIEU = {
  nguoi: ({ S, O }) => { O(0, -14, 6); S([[0, -8], [0, 6]]); S([[0, 6], [-7, 21]]); S([[0, 6], [7, 21]]); S([[-11, 3], [0, -4], [11, 3]]); },
  di: ({ S, O }) => { O(2, -15, 6); S([[1, -9], [-1, 5]]); S([[-1, 5], [6, 12], [10, 21]]); S([[-1, 5], [-6, 13], [-13, 20]]); S([[0, -5], [-9, 1], [-8, 6]]); S([[0, -5], [9, 0], [14, -4]]); },
  giang: ({ S, O }) => { O(0, -14, 6); S([[0, -8], [0, 6]]); S([[0, 6], [-12, 21]]); S([[0, 6], [12, 21]]); S([[-21, -7], [0, -3], [21, -7]]); },
  be: ({ S, O, L }) => { L(-15, -20, -15, 20); L(-19, -20, -11, -20); L(-19, 20, -11, 20); O(6, 10, 2.6, 2.6, 1.5); S([[6, 13], [6, 17]], 1.5); S([[6, 17], [3, 21]], 1.5); S([[6, 17], [9, 21]], 1.5); S([[2, 15], [6, 14], [10, 15]], 1.3); },
  me: ({ S, O }) => { O(0, -12, 6); S([[-5, -16], [-10, -8], [-8, 2]], 1.8); S([[5, -16], [10, -8], [8, 2]], 1.8); S([[0, -5], [-5, 6], [-11, 20], [0, 21], [11, 20], [5, 6], [0, -5]]); },
  con: ({ S, O, D }) => { O(0, -9, 8); D(-3, -10, 1.1); D(3, -10, 1.1); S([[-3, -6], [0, -4.5], [3, -6]], 1.3); S([[0, 0], [0, 10]]); S([[-10, 0], [0, 4], [10, 0]]); S([[0, 10], [-5, 20]]); S([[0, 10], [5, 20]]); },
  tay: ({ S }) => { S([[-9, 21], [-11, 6], [-19, -2], [-16, -6], [-9, -1], [-9, -16], [-5, -17], [-4, -3], [-2, -20], [2, -20], [3, -3], [6, -18], [10, -17], [9, -1], [13, -11], [17, -9], [13, 7], [9, 21]], 1.9); },
  ban5: a => BIEU.tay(a),
  chan: ({ S }) => { S([[-7, -20], [-5, 2], [-12, 13], [-10, 19], [13, 19], [17, 14], [7, 8], [5, -20]]); S([[9, 19], [10, 15]], 1.3); S([[13, 18], [14, 15]], 1.3); },
  mieng: ({ S }) => { S([[-19, 0], [-9, -8], [0, -5], [9, -8], [19, 0], [9, 10], [0, 12], [-9, 10], [-19, 0]]); S([[-19, 0], [-8, 1], [0, 3], [8, 1], [19, 0]], 1.6); },
  bong: ({ S }) => { S([[-17, -14], [0, -18], [17, -14], [20, -3], [14, 8], [-2, 9], [-12, 19], [-10, 8], [-19, 2], [-17, -14]]); },
  noi: a => { BIEU.bong(a); a.D(-8, -4); a.D(0, -4); a.D(8, -4); },
  lenh: a => { BIEU.bong(a); a.L(0, -13, 0, -4, 2.8); a.D(0, 2, 1.8); },
  mat: ({ S, O, D }) => { S([[-20, 0], [-8, -11], [8, -11], [20, 0], [8, 10], [-8, 10], [-20, 0]]); O(0, 0, 6); D(0, 0, 2.4); },
  mat2: ({ S, O, D }) => { O(-11, -6, 8, 6.5); D(-11, -6, 2); O(11, -6, 8, 6.5); D(11, -6, 2); S([[12, 5], [8, 14], [12, 19], [16, 14], [12, 5]], 1.8); },
  tai: ({ S }) => { S([[5, 20], [-2, 14], [-1, 6], [-9, -2], [-7, -14], [3, -20], [13, -14], [13, -3], [5, 4]]); S([[-2, -6], [3, -12], [8, -8], [4, -2]], 1.6); S([[-14, -13], [-18, -4], [-15, 5]], 1.5); S([[-20, -16], [-24, -4], [-21, 8]], 1.4); },
  tim: ({ S }) => { S([[0, 18], [-17, 0], [-16, -12], [-7, -15], [0, -6]]); S([[0, -6], [7, -15], [16, -12], [17, 0], [0, 18]]); },
  matroi: ({ O, L }) => { O(0, 0, 9); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4 + .2; L(13 * Math.cos(t), 13 * Math.sin(t), 20 * Math.cos(t), 20 * Math.sin(t), 1.8); } },
  trang: ({ S }) => { S([[7, -19], [-8, -14], [-14, 0], [-8, 14], [7, 19]]); S([[7, 19], [-2, 9], [-3, -8], [7, -19]]); },
  dem: ({ S, L }) => { S([[4, -19], [-7, -14], [-10, -4], [-4, 6], [5, 7]]); S([[5, 7], [-1, 0], [-1, -11], [4, -19]]); L(-20, 17, 20, 17); L(12, -13, 12, -7, 1.4); L(9, -10, 15, -10, 1.4); },
  lua: ({ S }) => { S([[0, 20], [-13, 14], [-14, 2], [-6, -6], [-5, -20]]); S([[-5, -20], [6, -10], [9, -2], [13, -7], [15, 6], [11, 16], [0, 20]]); S([[0, 19], [-5, 12], [0, 3], [5, 12], [0, 19]], 1.6); },
  nuoc: ({ S }) => { S([[0, -20], [-11, -1], [-9, 10], [0, 14], [9, 10], [11, -1], [0, -20]]); S([[-20, 19], [-13, 22], [-6, 19], [1, 22], [8, 19], [15, 22], [21, 19]], 1.6); },
  nui: ({ Z }) => { Z([[-22, 18], [-9, -8], [-2, 4], [6, -18], [22, 18]]); Z([[1, -7], [5, -4], [9, -8]], 1.4); },
  cay: ({ S, L }) => { L(-3, 21, -2, 5); L(4, 21, 3, 5); S([[-2, 6], [-16, 3], [-15, -9], [-4, -19], [8, -17], [16, -6], [13, 4], [2, 6]]); },
  nha: ({ Z }) => { Z([[-21, -2], [0, -20], [21, -2]]); Z([[-15, -6], [-15, 19], [15, 19], [15, -6]]); Z([[-4, 19], [-4, 6], [5, 6], [5, 19]], 1.7); },
  ruong: ({ Z, L }) => { Z([[-18, -15], [18, -15], [18, 15], [-18, 15], [-18, -15]]); L(0, -15, 0, 15); L(-18, 0, 18, 0); },
  soi: ({ S }) => { S([[-20, -8], [-12, -15], [-4, -7], [-10, 2], [0, 8], [8, -2], [4, -12], [14, -14], [16, 0], [6, 12], [18, 18]]); },
  com: ({ S, L }) => { S([[-18, -2], [-14, 12], [-6, 18], [6, 18], [14, 12], [18, -2]]); L(-20, -2, 20, -2); S([[-12, -3], [-6, -11], [2, -12], [10, -9], [13, -3]], 1.8); L(5, -11, 16, -22, 1.8); L(10, -9, 21, -19, 1.8); },
  cho: ({ S, O, D }) => { O(0, 2, 12, 11); S([[-10, -5], [-17, -13], [-18, 3], [-11, 6]]); S([[10, -5], [17, -13], [18, 3], [11, 6]]); D(-4, 0); D(4, 0); D(0, 6, 2.3); S([[-4, 9], [0, 11], [4, 9]], 1.4); },
  lon: ({ O, D, L }) => { O(0, 1, 16, 14); O(0, 5, 6.5, 4.5, 1.7); D(-2.3, 5, 1.1); D(2.3, 5, 1.1); D(-7, -3); D(7, -3); L(-13, -7, -15, -18); L(-15, -18, -5, -12); L(13, -7, 15, -18); L(15, -18, 5, -12); },
  dao: ({ Z, L }) => { Z([[-9, 7], [11, -15], [18, -19], [15, -11], [-5, 11]]); L(-13, 4, -2, 15, 2.6); L(-7, 9, -17, 20, 3.4); },
  giao: ({ Z, L, S }) => { L(-15, 21, 8, -8, 2.6); Z([[5, -11], [19, -21], [12, -4], [5, -11]]); S([[5, -4], [0, -9], [-3, -2]], 1.6); },
  xu: ({ O, Z }) => { O(0, 0, 17); Z([[-5, -5], [5, -5], [5, 5], [-5, 5], [-5, -5]], 1.8); },
  xu3: ({ O, Z }) => { for (const [a, b] of [[-11, 9], [11, 9], [0, -10]]) { O(a, b, 10); Z([[a - 3, b - 3], [a + 3, b - 3], [a + 3, b + 3], [a - 3, b + 3], [a - 3, b - 3]], 1.4); } },
  may: ({ S }) => { S([[-17, 2], [-21, -6], [-11, -13], [0, -18], [11, -13], [20, -7], [17, 2], [-17, 2]]); },
  mua: a => { BIEU.may(a); for (const [x, y] of [[-11, 7], [0, 7], [11, 7], [-6, 15], [5, 15]]) a.L(x, y, x - 3, y + 7, 1.7); },
  gio: ({ S }) => { S([[-20, -8], [4, -9], [12, -15], [6, -20], [1, -15]]); S([[-20, 2], [12, 1], [20, 8], [13, 15], [7, 10]]); S([[-16, 12], [-3, 12], [2, 18], [-3, 20]], 1.7); },
  cua: ({ Z, L, D }) => { Z([[-17, 20], [-17, -20], [17, -20], [17, 20]]); L(0, -20, 0, 20); D(-4, 2, 1.8); D(4, 2, 1.8); L(-21, 20, 21, 20); },
  cuamo: ({ Z, L, D }) => { Z([[-14, 19], [-14, -20], [15, -20], [15, 19]]); Z([[-14, -20], [0, -14], [0, 24], [-14, 19]]); D(-4, 5, 1.8); L(6, -4, 10, -7, 1.5); L(6, 3, 11, 3, 1.5); L(6, 10, 10, 13, 1.5); },
  buoc: ({ O, D }) => { for (const [a, b] of [[-10, 10], [9, -4]]) { O(a, b, 4.5, 7.5); D(a - 5, b - 9, 1.5); D(a - 1, b - 11, 1.6); D(a + 4, b - 10, 1.5); } },
  but: ({ Z, L }) => { Z([[-17, -19], [9, -19], [9, 19], [-17, 19], [-17, -19]]); L(-12, -11, 3, -11, 1.4); L(-12, -4, 4, -4, 1.4); L(-12, 3, 0, 3, 1.4); L(1, 13, 20, -9, 3.4); L(1, 13, -1, 17, 1.6); },
  giaytrang: ({ Z }) => { Z([[-14, -18], [8, -18], [14, -11], [14, 18], [-14, 18], [-14, -18]]); Z([[8, -18], [8, -11], [14, -11]], 1.5); },
  dau: ({ O, S, D }) => { O(0, 1, 14, 16); S([[-14, -4], [-10, -17], [0, -20], [10, -17], [14, -4]], 2.6); D(-5, 1, 1.5); D(5, 1, 1.5); S([[-5, 9], [0, 11], [5, 9]], 1.5); },
  luoi: ({ S, L }) => { S([[-19, -8], [0, -14], [19, -8]]); S([[-19, -8], [-8, -3], [8, -3], [19, -8]]); S([[-9, -3], [-9, 12], [0, 19], [9, 12], [9, -3]]); L(0, 1, 0, 11, 1.4); },
  xuong: ({ S }) => { S([[-9, 4], [-17, 2], [-20, 9], [-13, 13], [-10, 20], [-4, 17], [-4, 9]]); S([[-9, 4], [6, -11]]); S([[-4, 9], [11, -6]]); S([[6, -11], [5, -18], [12, -20], [14, -13], [21, -10], [18, -4], [11, -6]]); },
  thit: ({ S, O, L, D }) => { O(-5, -4, 14, 12); S([[-12, -5], [-6, -10], [1, -5], [-4, 1]], 1.5); L(6, 6, 15, 14, 3.2); D(18, 13, 2.8); D(15, 18, 2.8); },
  truc: ({ S, L }) => { L(-4, 21, -2, -20); L(4, 21, 5, -20); L(-4, 7, 4, 7, 1.7); L(-3, -7, 5, -7, 1.7); S([[5, -8], [14, -17], [21, -15], [13, -8], [5, -8]], 1.7); S([[-4, 6], [-13, -1], [-20, 2], [-12, 8], [-4, 6]], 1.7); },
  roi2: ({ S, L }) => { L(-10, 13, 17, -19, 3); S([[-18, 14], [-13, 6], [-5, 10], [-8, 19], [-16, 21], [-18, 14]]); },
  roi: ({ O, f, q, c, L }) => { O(0, -13, 6); f.A(...q(0, -4), ...q(0, 19), c, { w: 2.2 }); L(-9, -8, -11, 2, 1.4); L(9, -8, 11, 2, 1.4); },
  suc: ({ S }) => { S([[-19, 15], [-17, -2], [-11, -14], [-2, -18], [2, -11], [-5, -7], [-6, 2], [3, -6], [14, -2], [19, 10], [14, 18], [-19, 17]]); S([[4, 5], [9, 3], [12, 7]], 1.4); },
  ma: ({ S, D, O }) => { S([[-14, 19], [-15, -4], [-9, -17], [0, -20], [9, -17], [15, -4], [14, 19], [7, 12], [0, 19], [-7, 12], [-14, 19]]); D(-5, -6, 2.4); D(5, -6, 2.4); O(0, 4, 3, 4.5, 1.7); },
  mam: ({ S, D }) => { S([[0, 9], [1, -2], [0, -9]]); S([[0, -8], [-9, -19], [-18, -17], [-13, -7], [0, -5]]); S([[0, -9], [9, -21], [18, -18], [13, -9], [0, -6]]); S([[-21, 11], [0, 8], [21, 11]]); D(-9, 17, 1.2); D(3, 18, 1.2); D(12, 16, 1.2); },
  gia: ({ S, O, L }) => { O(-3, -14, 6); S([[-7, -10], [-4, 1], [1, -10]], 1.6); S([[0, -8], [5, 2], [2, 10]]); S([[2, 10], [-3, 21]]); S([[2, 10], [7, 21]]); S([[3, -3], [10, 0], [15, 0]]); L(15, -4, 16, 21); S([[15, -4], [13, -8], [9, -6]], 1.8); },
  vong: ({ S, f, q, c }) => { const P = []; for (let i = 0; i <= 14; i++) { const t = -.9 + i * .36; P.push([16 * Math.cos(t), 16 * Math.sin(t)]); } S(P, 2.4); const [a, b] = P[14]; f.L(...q(a, b), ...q(a - 9, b + 1), c, { w: 2.2 }); f.L(...q(a, b), ...q(a + 1, b + 9), c, { w: 2.2 }); },
  len: ({ L, f, q, c }) => { L(-19, 12, 19, 12, 3); f.A(...q(0, 7), ...q(0, -20), c, { w: 2.6 }); },
  xuong2: ({ L, f, q, c }) => { L(-19, -12, 19, -12, 3); f.A(...q(0, -7), ...q(0, 20), c, { w: 2.6 }); },
  dung: ({ f, x, y, z, c }) => { f.V(x, y, 14 * z, c); },
  that: ({ O, f, x, y, z, c }) => { O(0, 0, 18); f.V(x, y, 9 * z, c); },
  sai: ({ f, x, y, z, c }) => { f.X(x, y, 13 * z, c); },
  khop: ({ Z }) => { Z([[-21, -13], [-3, -13], [4, 0], [-3, 13], [-21, 13], [-21, -13]]); Z([[21, -13], [4, -13], [11, 0], [4, 13], [21, 13], [21, -13]]); },
  toa: ({ O, L }) => { O(0, 6, 7); for (let i = 0; i < 7; i++) { const t = Math.PI + i * Math.PI / 6; L(12 * Math.cos(t), 6 + 12 * Math.sin(t), 23 * Math.cos(t), 6 + 24 * Math.sin(t), 2); } L(-14, 18, 14, 18, 2); },
  nhieu: ({ D }) => { for (const [a, b] of [[-15, -12], [-4, -15], [8, -13], [16, -4], [-10, -2], [2, -4], [-17, 8], [-5, 9], [7, 7], [15, 13], [1, 17], [-12, 18]]) D(a, b, 3); },
  ru: ({ S, L, T }) => { S([[-20, -3], [-9, 7], [7, 7], [17, -3]]); L(-11, 7, -14, 14, 1.6); L(-2, 9, -2, 16, 1.6); L(7, 7, 10, 14, 1.6); T(14, -9, 'z', 15); T(22, -16, 'z', 12); },
  gio2: ({ Z, S, L }) => { Z([[-19, -3], [-13, 18], [13, 18], [19, -3], [-19, -3]]); S([[-14, -4], [-9, -18], [9, -18], [14, -4]]); L(-16, 7, 16, 7, 1.4); },
  doi: ({ Z, S, O }) => { Z([[-15, -21], [-10, -12], [10, -12], [15, -21], [-15, -21]]); O(0, -6, 5); S([[0, -1], [0, 10]]); S([[0, 10], [-6, 21]]); S([[0, 10], [6, 21]]); S([[-11, -12], [-9, 0], [0, 3]], 1.8); S([[11, -12], [9, 0], [0, 3]], 1.8); },
  lai: ({ f, x, y, z, c }) => { f.I('nguoi', x - 13 * z, y, z * .8, c); f.A(x + 22 * z, y, x + 2 * z, y, 'd' === c ? 'x' : 'd', { w: 2.6 }); },
  dixa: ({ f, x, y, z, c }) => { f.I('di', x - 13 * z, y, z * .8, c); f.A(x + 2 * z, y, x + 23 * z, y, 'd' === c ? 'x' : 'd', { w: 2.6 }); },
  gan: ({ f, x, y, z, c }) => { f.I('nguoi', x - 13 * z, y, z * .8, c); f.B(x + 5 * z, y + 4 * z, 13 * z, 13 * z, 'd' === c ? 'x' : 'd'); },
  xa: ({ f, x, y, z, c }) => { f.I('nguoi', x - 18 * z, y + 4 * z, z * .7, c); f.N(x - 8 * z, y + 2 * z, x + 13 * z, y - 9 * z); f.B(x + 15 * z, y - 16 * z, 8 * z, 8 * z, 'd' === c ? 'x' : 'd'); },
  que1: ({ L }) => L(-20, 0, 20, 0, 4.5), que2: ({ L }) => { L(-14, -8, 14, -8, 4.5); L(-20, 9, 20, 9, 4.5); }, que3: ({ L }) => { L(-15, -14, 15, -14, 4.5); L(-12, 0, 12, 0, 4.5); L(-20, 14, 20, 14, 4.5); },
};
const VE = (() => {
  let r = 1;
  const seed = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } r = h >>> 0 || 1; };
  const rnd = () => { r ^= r << 13; r >>>= 0; r ^= r >>> 17; r ^= r << 5; r >>>= 0; return r / 4294967296; };
  const rr = (a, b) => a + rnd() * (b - a);
  const noise = () => { const v = Array.from({ length: 40 }, () => rr(-1, 1)); return x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return v[i % 40] * (1 - u) + v[(i + 1) % 40] * u; }; };
  const n1 = x => Math.round(x * 10) / 10;
  const PEN = { x: ['--mx', 2.3], d: ['--md', 3], c: ['--mc', 1.5], h: ['--mh', 15], v: ['--mv', 2.3] };
  const len = P => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
  function resample(P, ds) {
    const L = len(P), n = Math.max(2, Math.round(L / ds)), out = [P[0]]; let i = 1, acc = 0, prev = P[0];
    for (let k = 1; k < n; k++) { const t = L * k / n; for (; i < P.length; i++) { const d = Math.hypot(P[i][0] - prev[0], P[i][1] - prev[1]); if (acc + d >= t) { const f = (t - acc) / d; out.push([prev[0] + (P[i][0] - prev[0]) * f, prev[1] + (P[i][1] - prev[1]) * f]); break; } acc += d; prev = P[i]; } }
    out.push(P[P.length - 1]); return out;
  }
  /* cong mượt qua các điểm (Catmull-Rom) */
  const smooth = P => { if (P.length < 3) return P; const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let t = 0; t < 1; t += .1) { const q = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); o.push([q(0), q(1)]); } } o.push(P[P.length - 1]); return o; };
  /* một nét bút: rung nhẹ, chỗ đậm chỗ nhạt, cuối nét nhấc bút */
  function stroke(P, c, o = {}) {
    const hi = c === 'h', L = len(P), Q = resample(P, o.ds || (hi ? 9 : L > 60 ? 7 : 4)), w = o.w || PEN[c][1], a = noise(), b = noise(), wn = noise(), amp = (o.j ?? 1) * Math.min(1.35, .25 + L / 170), N = Q.length;
    let s = 0; const C = Q.map((p, i) => { if (i) s += Math.hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]); const q0 = Q[Math.max(0, i - 1)], q1 = Q[Math.min(N - 1, i + 1)], d = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, nx = -(q1[1] - q0[1]) / d, ny = (q1[0] - q0[0]) / d, e = Math.min(1, i / 2, (N - 1 - i) / 2 + .4), k = (a(s / 62) * amp + b(s / 15) * .22) * e; return [p[0] + nx * k, p[1] + ny * k, nx, ny, s]; });
    const W = C.map((p, i) => { if (hi) return w / 2 * (1 + wn(p[4] / 40) * .06); const t0 = Math.min(1, .72 + p[4] / 14 * .28), t1 = Math.min(1, .3 + (s - p[4]) / 16); return w / 2 * t0 * t1 * (1 + wn(p[4] / 30) * .16); });
    const l = C.map((p, i) => n1(p[0] + p[2] * W[i]) + ' ' + n1(p[1] + p[3] * W[i])), m = C.map((p, i) => n1(p[0] - p[2] * W[i]) + ' ' + n1(p[1] - p[3] * W[i])).reverse();
    return { k: 's', c, w, L: s, C: C.map(p => [n1(p[0]), n1(p[1])]), d: 'M' + l.join('L') + 'L' + m.join('L') + 'Z' };
  }
  /* bộ dụng cụ cho người vẽ */
  function kit(w, h) {
    const steps = [{ cap: '', it: [] }], add = i => { steps[steps.length - 1].it.push(i); return f; };
    const X0 = 50, Y0 = h - 40, gx = x => X0 + x * (w - 106) / 100, gy = y => Y0 - y * (h - 74) / 100;
    const f = {
      w, h, steps, gx, gy, r: rr,
      s(cap, o = {}) { steps.push({ cap, it: [], ...o }); return f; },
      P(P, c = 'x', o) { return add(stroke(smooth(P), c, o)); },
      L(x1, y1, x2, y2, c = 'x', o = {}) { const b = (o.b ?? rr(-.005, .005)) * Math.hypot(x2 - x1, y2 - y1), d = Math.hypot(x2 - x1, y2 - y1) || 1; return add(stroke(smooth([[x1, y1], [(x1 + x2) / 2 - (y2 - y1) / d * b, (y1 + y2) / 2 + (x2 - x1) / d * b], [x2, y2]]), c, o)); },
      Z(P, c = 'x', o) { for (let i = 1; i < P.length; i++) f.L(...P[i - 1], ...P[i], c, o); return f; }, // đường gấp khúc
      A(x1, y1, x2, y2, c = 'x', o = {}) { const d = Math.hypot(x2 - x1, y2 - y1) || 1, b = (o.b || 0) * d, m = [(x1 + x2) / 2 - (y2 - y1) / d * b, (y1 + y2) / 2 + (x2 - x1) / d * b], t = Math.atan2(y2 - m[1], x2 - m[0]), z = o.z || Math.min(11, 5 + d / 12); f.P([[x1, y1], m, [x2, y2]], c, o); f.L(x2 - z * Math.cos(t + .5), y2 - z * Math.sin(t + .5), x2, y2, c, { ...o, j: .4 }); return f.L(x2, y2, x2 - z * Math.cos(t - .55), y2 - z * Math.sin(t - .55), c, { ...o, j: .4 }); },
      T(x, y, t, c = 'x', o = {}) { return add({ k: 't', x, y, t: String(t), c, s: o.s || 19, a: o.a || 'start', r: o.r ?? rr(-1.6, 1.6), f: o.f }); },
      D(x, y, c = 'x', q = 4.6) { return add({ k: 'd', x, y, c, q, d: blob(x, y, q) }); },
      O(x, y, a, b, c = 'd', o = {}) { const P = [], t0 = rr(-2.6, -2), e = rr(.02, .06); for (let i = 0; i <= 26; i++) { const t = t0 + i / 24 * Math.PI * 2, k = 1 + e * (i / 26 - .4); P.push([x + a * k * Math.cos(t), y + b * k * Math.sin(t)]); } return add(stroke(P, c, { w: o.w || (c === 'd' ? 2.4 : 2), ds: Math.max(1.6, Math.min(6, (a + b) / 9)), ...o })); },
      B(x, y, a, b, c = 'x', o = {}) { const e = o.e ?? 2.5; f.L(x - rr(0, e), y, x + a + rr(0, e), y + rr(-1, 1), c, o); f.L(x + a, y - rr(0, e), x + a + rr(-1, 1), y + b + rr(0, e), c, o); f.L(x + a + rr(0, e), y + b, x - rr(0, e), y + b + rr(-1, 1), c, o); return f.L(x, y + b + rr(0, e), x + rr(-1, 1), y - rr(0, e), c, o); },
      K(x, y, a, b, c = 'x', o = {}) { const g = o.g || 9, P = []; for (let k = g * .7; k < a + b; k += g * rr(.85, 1.15)) { const p = [x + Math.min(k, a), y + Math.max(0, k - a)], q = [x + Math.max(0, k - b), y + Math.min(k, b)]; P.push(P.length % 2 ? [q, p] : [p, q]); } P.forEach(([p, q]) => f.L(...p, ...q, c, { w: o.w || 1.3, j: .5, q: 1 })); return f; },
      H(x1, y1, x2, y2, o = {}) { return add(stroke([[x1, y1], [(x1 + x2) / 2, (y1 + y2) / 2 + rr(-1.5, 1.5)], [x2, y2]], 'h', o)); },
      X(x, y, z = 9, c = 'd') { f.L(x - z, y - z, x + z, y + z, c); return f.L(x + z, y - z, x - z, y + z, c); },
      U(x1, x2, y, c = 'd') { return f.P([[x1, y], [(x1 + x2) / 2, y + 2.5], [x2, y - 1]], c, { w: 2.2 }); },
      N(x1, y1, x2, y2, c = 'c', o = {}) { const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; for (let t = 0; t < d;) { const e = Math.min(d, t + rr(5, 8)); f.L(x1 + ux * t, y1 + uy * t, x1 + ux * e, y1 + uy * e, c, { j: .3, q: 1, ...o }); t = e + rr(4, 6); } return f; },
      hl(x, y, t, c = 'x', o = {}) { const s = o.s || 22, a = (o.w || t.replace(/[_^]/g, '').length * s * .43 + 10) / 2; f.H(x - a, y - s * .32, x + a, y - s * .32, { w: s * .98 }); return f.T(x, y, t, c, { a: 'middle', s, r: 0 }); },
      lich(x, y, t, z = 1, c = 'x', o = {}) { f.B(x - 17 * z, y - 34 * z, 34 * z, 34 * z, c, { w: 2, e: 1 }); f.L(x - 17 * z, y - 24 * z, x + 17 * z, y - 24 * z, c, { w: 1.8 }); f.L(x - 8 * z, y - 38 * z, x - 8 * z, y - 30 * z, c, { w: 1.8 }); f.L(x + 8 * z, y - 38 * z, x + 8 * z, y - 30 * z, c, { w: 1.8 }); return t ? f.T(x, y - 7 * z, t, c, { a: 'middle', s: (o.s || 17) * z, r: 0 }) : f; },
      so(x, y, t, w = 44, h = 56, c = 'x', o = {}) { f.B(x - w / 2, y - h / 2, w, h, c, { w: 2, e: 1 }); f.L(x - w / 2 + 6, y - h / 2, x - w / 2 + 6, y + h / 2, c, { w: 1.5 }); String(t || '').split('|').forEach((k, i, a) => f.T(x + 3, y + 5 + (i - (a.length - 1) / 2) * 16, k, c, { a: 'middle', s: o.s || 15, r: 0 })); return f; },
      can(x, y, g = 0, a = '', b = '', c = 'x', o = {}) { const L = o.l || 92; f.L(x, y, x, y - 92, c, { w: 2.6 }); f.L(x - 24, y, x + 24, y, c, { w: 2.8 }); const dy = L * Math.sin(g), dx = L * Math.cos(g), l = [x - dx, y - 88 - dy], r = [x + dx, y - 88 + dy]; f.L(...l, ...r, c, { w: 2.6 }); for (const [p, t] of [[l, a], [r, b]]) { f.L(p[0], p[1], p[0] - 24, p[1] + 34, c, { w: 1.5 }); f.L(p[0], p[1], p[0] + 24, p[1] + 34, c, { w: 1.5 }); f.P([[p[0] - 30, p[1] + 34], [p[0], p[1] + 45], [p[0] + 30, p[1] + 34]], c, { w: 2.3 }); f.L(p[0] - 30, p[1] + 34, p[0] + 30, p[1] + 34, c, { w: 1.8 }); if (t) f.T(p[0], p[1] + 64, t, c, { a: 'middle', s: o.s || 18, r: 0 }); } return f; },
      khoa(x, y, z = 1, c = 'c') { f.B(x - 9 * z, y - 13 * z, 18 * z, 13 * z, c, { w: 2, e: 1 }); return f.P([[x - 6 * z, y - 13 * z], [x - 6 * z, y - 20 * z], [x, y - 25 * z], [x + 6 * z, y - 20 * z], [x + 6 * z, y - 13 * z]], c, { w: 1.9 }); },
      coc(x, y, z = 1, c = 'x') { f.Z([[x - 11 * z, y - 22 * z], [x - 8 * z, y], [x + 8 * z, y], [x + 11 * z, y - 22 * z]], c, { w: 2 }); f.L(x - 12 * z, y - 22 * z, x + 12 * z, y - 22 * z, c, { w: 2 }); f.P([[x + 10 * z, y - 18 * z], [x + 18 * z, y - 15 * z], [x + 16 * z, y - 7 * z], [x + 9 * z, y - 6 * z]], c, { w: 1.7 }); f.P([[x - 3 * z, y - 26 * z], [x, y - 31 * z], [x - 4 * z, y - 36 * z]], c, { w: 1.4 }); return f.P([[x + 5 * z, y - 26 * z], [x + 8 * z, y - 31 * z], [x + 4 * z, y - 36 * z]], c, { w: 1.4 }); },
      kinh(x, y, q = 30, c = 'd') { f.O(x, y, q, q, c, { w: 3 }); return f.L(x + q * .72, y + q * .72, x + q * 1.45, y + q * 1.45, c, { w: 5 }); },
      may(x, y, z = 1, c = 'x') { const q = (a, b) => [x + a * z, y + b * z]; f.P([q(-26, 6), q(-32, -4), q(-22, -13), q(-10, -22), q(6, -20), q(14, -13), q(28, -12), q(32, 0), q(24, 7), q(-26, 6)], c, { w: 2.1, ds: 3 }); for (const a of [-18, -4, 10, 22]) f.L(...q(a, 14), ...q(a - 6, 26), c, { w: 1.7 }); return f; },
      noi2(x, y, a, b, t, c = 'x', o = {}) { /* bong bóng nói */ f.B(x - a, y - b, 2 * a, 2 * b, c, { w: 2, e: 1 }); const u = o.u || -1; f.L(x + u * a * .5, y + b, x + u * a * .66, y + b + 13, c, { w: 1.9 }); f.L(x + u * a * .66, y + b + 13, x + u * a * .26, y + b, c, { w: 1.9 }); return f.T(x, y + (o.s || 20) * .33, t, c, { a: 'middle', s: o.s || 20, r: 0 }); },
      nguoi(x, y, o = {}) { // tay: 1 giơ lên; mat: vui | buon; non: la | tho
        const z = o.z || 1, c = o.c || 'x', q = (a, b) => [x + a * z, y - b * z], S = (P, k) => f.P(P.map(p => q(...p)), c, k); const W = { w: 2 * Math.min(1.15, .55 + z * .45) };
        f.O(...q(0, 45), 8.5 * z, 9 * z, c, W); S([[0, 36], [.5, 26], [0, 16]], W); S([[-7, 0], [-4, 8], [0, 16]], W); S([[0, 16], [4, 8], [7, 0]], W);
        if (o.tay === 1) { S([[0, 31], [-7, 37], [-13, 46]], W); S([[0, 31], [7, 37], [13, 46]], W); } else if (o.tay === 2) { S([[0, 31], [8, 30], [17, 33]], W); S([[0, 31], [-6, 26], [-10, 18]], W); } else if (o.tay === -2) { S([[0, 31], [-8, 30], [-17, 33]], W); S([[0, 31], [6, 26], [10, 18]], W); } else { S([[0, 31], [-6, 26], [-10, 18]], W); S([[0, 31], [6, 26], [10, 18]], W); }
        if (o.mat) { f.D(...q(-3, 46.5), c, 1.1 * z); f.D(...q(3, 46.5), c, 1.1 * z); const m = o.mat === 'vui' ? -2.4 : 2; S([[-3.4, 42 - m * -.2], [0, 42 + m], [3.4, 42 - m * -.2]], { w: 1.4 }); }
        if (o.non === 'la') { f.L(...q(-15, 49), ...q(0, 61), c, W); f.L(...q(0, 61), ...q(15, 49), c, W); f.L(...q(-15, 49), ...q(15, 49), c, W); }
        if (o.non === 'tho') { S([[-10, 50], [-7, 57], [0, 59], [7, 57], [10, 50]], W); f.L(...q(-13, 50), ...q(13, 50), c, W); }
        return f;
      },
      nha(x, y, o = {}) { const z = o.z || 1, c = o.c || 'x', q = (a, b) => [x + a * z, y - b * z]; f.B(x - 18 * z, y - 26 * z, 36 * z, 26 * z, c); f.L(...q(-23, 25), ...q(0, 45), c); f.L(...q(0, 45), ...q(23, 25), c); return f.B(x - 5 * z, y - 15 * z, 10 * z, 15 * z, c, { w: 1.7 }); },
      giay(x, y, w, h, t, o = {}) { const c = o.c || 'x'; f.B(x, y, w, h, c); if (t) f.T(x + w / 2, y + 19, t, c, { a: 'middle', s: o.s || 16, r: 0 }); let dem = 0; for (let k = y + (t ? 30 : 12); k < y + h - 7 && dem < (o.n ?? 99); k += 11, dem++) f.L(x + 7, k, x + w - rr(7, 18), k, 'c', { w: 1.4 }); return f; },
      giot(x, y, q = 14, c = 'x') { return f.P([[x, y - q * 1.3], [x + q * .75, y + q * .1], [x + q * .55, y + q * .8], [x, y + q], [x - q * .55, y + q * .8], [x - q * .75, y + q * .1], [x, y - q * 1.3]], c, { w: 2, ds: 3 }); },
      den(x, y, q = 12, c = 'x') { f.O(x, y, q, q, c, { w: 2 }); f.L(x - q * .4, y + q, x - q * .35, y + q * 1.55, c, { w: 1.8 }); f.L(x + q * .4, y + q, x + q * .35, y + q * 1.55, c, { w: 1.8 }); return f.L(x - q * .4, y + q * 1.55, x + q * .4, y + q * 1.55, c, { w: 1.8 }); },
      duong(x, y, w, h, c = 'x') { f.L(x, y, x + w * .4, y - h, c); f.L(x + w, y, x + w * .6, y - h, c); f.L(x + w * .5, y - 3, x + w * .5, y - h * .26, c, { w: 2.4 }); f.L(x + w * .5, y - h * .42, x + w * .5, y - h * .6, c, { w: 2 }); return f.L(x + w * .5, y - h * .74, x + w * .5, y - h * .88, c, { w: 1.6 }); },
      nghi(x, y, a, b, o = {}) { const c = o.c || 'x', P = []; const n = 9; for (let i = 0; i <= n * 6; i++) { const t = i / (n * 6) * Math.PI * 2, k = 1 + .09 * Math.abs(Math.sin(t * n / 2)); P.push([x + a * k * Math.cos(t), y + b * k * Math.sin(t)]); } add(stroke(P, c, { w: 1.8, j: .5 })); const u = o.u || -1; f.O(x + u * a * .72, y + b * 1.15, 4.5, 3.6, c, { w: 1.6 }); return f.O(x + u * a * .86, y + b * 1.42, 2.6, 2.2, c, { w: 1.5 }); },
      ngoac(x1, x2, y, c = 'x', u = 1) { const m = (x1 + x2) / 2, k = Math.min(12, (x2 - x1) / 5); f.P([[x1, y], [x1 + k * .4, y + 7 * u], [x1 + k, y + 9 * u], [m - k, y + 9 * u], [m - k * .3, y + 11 * u], [m, y + 17 * u]], c, { w: 1.9, j: .5 }); return f.P([[m, y + 17 * u], [m + k * .3, y + 11 * u], [m + k, y + 9 * u], [x2 - k, y + 9 * u], [x2 - k * .4, y + 7 * u], [x2, y]], c, { w: 1.9, j: .5 }); },
      V(x, y, z = 9, c = 'x') { return f.P([[x - z, y - z * .1], [x - z * .3, y + z * .8], [x + z * 1.1, y - z]], c, { w: 2.8, j: .3 }); },
      ax2(x, y, w, h, yl, xl, o = {}) { const s = o.s || 18; f.L(x, y + 6, x, y - h, 'x', { w: 1.9 }); f.L(x, y - h, x - 4, y - h + 8, 'x', { w: 1.6 }); f.L(x, y - h, x + 4, y - h + 8, 'x', { w: 1.6 }); f.L(x - 6, y, x + w, y, 'x', { w: 1.9 }); f.L(x + w, y, x + w - 8, y - 4, 'x', { w: 1.6 }); f.L(x + w, y, x + w - 8, y + 4, 'x', { w: 1.6 }); f.T(x - 7, y - h + 11, yl, 'x', { a: 'end', s, r: 0 }); f.T(x + w + 2, y + 16, xl, 'x', { a: 'end', s, r: 0 });
        const X = a => x + a * (w - 12) / 100, Y = b => y - b * (h - 12) / 100; const g = { X, Y, ln(p, t, c = 'x', q = {}) { f.L(X(p[0]), Y(p[1]), X(p[2]), Y(p[3]), c, { w: c === 'd' ? 2.9 : 2.4, ...q }); if (t) { const e = q.at === 0 ? [p[0], p[1]] : [p[2], p[3]]; f.T(X(e[0]) + (q.dx ?? 3), Y(e[1]) + (q.dy ?? 4), t, c, { s: q.s || 17, a: q.a }); } return g; }, pt(e, t, yl, xl, c = 'x', q = {}) { const a = X(e[0]), b = Y(e[1]); if (yl) { f.N(a, b, x, b); f.T(x - 5, b + 5 + (q.yd || 0), yl, c, { a: 'end', s: 15, r: 0 }); } if (xl) { f.N(a, b, a, y); f.T(a + (q.xd || 0), y + 16, xl, c, { a: 'middle', s: 15, r: 0 }); } f.D(a, b, c, 3.8); if (t) f.T(a + (q.dx ?? 7), b + (q.dy ?? -7), t, c, { s: 18, r: 0 }); return g; }, ga(a, b, c2, d, c = 'd', q) { f.A(X(a), Y(b), X(c2), Y(d), c, q); return g; } }; return g; },

      /* biểu tượng trong BIEU; tên bắt đầu bằng # là chữ viết to */
      I(n, x, y, z = 1, c = 'x') { const k = Math.min(1.35, .5 + z * .5), q = (a, b) => [x + a * z, y + b * z], S = (P, w = 2.1) => f.P(P.map(p => q(...p)), c, { w: w * k, ds: 3 }), L = (a, b, d, e, w = 2.1) => f.L(...q(a, b), ...q(d, e), c, { w: w * k }), Z = (P, w) => { for (let i = 1; i < P.length; i++) L(...P[i - 1], ...P[i], w); }, O = (a, b, r, s = r, w = 2) => f.O(...q(a, b), r * z, s * z, c, { w: w * k }), D = (a, b, r = 1.7) => f.D(...q(a, b), c, r * z), T = (a, b, t, s = 18) => f.T(...q(a, b), t, c, { a: 'middle', s: s * z, r: 0 }); if (n[0] === '#') return f.T(x, y + 14 * z, n.slice(1), c, { a: 'middle', s: (n.length > 3 ? 34 : 44) * z, r: -2 }); BIEU[n]({ S, L, Z, O, D, T, f, q, c, z, x, y }); return f; },
      /* chữ Hán theo đúng nét viết; pal[i] là màu của mảnh i, grp cho biết nét nào thuộc mảnh nào */
      C(ch, x, y, z, pal = ['x'], grp) { const N = NET[ch], k = z / 1024; if (!N) return f.T(x + z / 2, y + z * .84, ch, pal[0], { a: 'middle', s: z * .92, r: 0 }); N.strokes.forEach((d, i) => add({ k: 'g', c: pal[grp ? +grp[i] || 0 : 0] || pal[0], d, m: N.medians[i], x, y, z: k, tf: `translate(${n1(x)} ${n1(y)}) scale(${k.toFixed(4)} ${(-k).toFixed(4)}) translate(0 -900)`, L: len(N.medians[i]) * k })); return f; },
      /* đường đi của thanh điệu trong ô w x h */
      G(t, x, y, w, h, c = 'd', o = {}) { if (o.k !== 0) { f.L(x - 3, y, x + w + 3, y, 'c', { w: 1, j: .4 }); f.L(x - 3, y + h, x + w + 3, y + h, 'c', { w: 1, j: .4 }); } const p = (a, b) => [x + w * a, y + h * b], e = { w: o.w || 3.6, ds: 3 }; return t === 1 ? f.P([p(0, .06), p(.5, .04), p(1, .06)], c, e) : t === 2 ? f.P([p(0, .8), p(.45, .6), p(1, .02)], c, e) : t === 3 ? f.P([p(0, .5), p(.3, .95), p(.6, .95), p(1, .35)], c, e) : t === 4 ? f.P([p(0, 0), p(.5, .42), p(1, 1)], c, e) : f.D(x + w / 2, y + h * .55, c, 5); },
      /* hai hàng chữ nối với nhau: zh ở trên, vi ở dưới, m[i] là chỗ của chữ thứ i trong câu tiếng Việt, foc là chữ đang nói tới */
      Y(x, y, w, zh, vi, m, foc, o = {}) { const n = zh.length, W = w / n, X = i => x + W * (i + .5), k = vi.length, V = w / k, XV = j => x + V * (j + .5), h = o.h || 92, s = o.s || Math.min(36, W / Math.max(...zh.map(t => t.length)) * .92), sv = o.sv || Math.min(25, V / Math.max(...vi.map(t => t.length)) * 2); zh.forEach((t, i) => { if (t === foc) { f.H(X(i) - t.length * s * .55, y + 24, X(i) + t.length * s * .55, y + 24, { w: s * 1.05 }); f.H(XV(m[i]) - vi[m[i]].length * sv * .27 - 4, y + h + 18, XV(m[i]) + vi[m[i]].length * sv * .27 + 4, y + h + 18, { w: sv * 1.1 }); } }); const up = i => m.every((v, a) => a === i || (a - i) * (v - m[i]) > 0); zh.forEach((t, i) => { f.T(X(i), y + 24 + s * .36, t, t === foc ? 'd' : 'x', { a: 'middle', s, r: 0 }); f.L(X(i), y + 30 + s * .5, XV(m[i]), y + h, up(i) ? 'c' : 'd', { w: up(i) ? 1.6 : 2.2 }); }); vi.forEach((t, j) => f.T(XV(j), y + h + 24, t, t === vi[m[zh.indexOf(foc)]] ? 'd' : 'x', { a: 'middle', s: sv, r: 0 })); return f; },
    };
    return f;
  }
  /* khuôn cho thẻ chữ: hàng trên là nghĩa, hàng dưới là âm. CHU.w[chữ] = [kiểu, mảnh, lời nghĩa, lời âm, hán việt, pinyin, các thanh, nét thuộc mảnh nào] */
  function khuon(id) { if (id[0] !== 'w' || !window.CHU) return null; const h = id.slice(2), w = CHU[h]; if (!w) return null; const fn = f => veChu(f, h, w); fn.w = 440; fn.h = 224; return fn; }
  function veChu(f, h, [k, a, cap, snd, hv, py, tn, grp]) {
    const cs = [...h], n = cs.length; f.s(cap);
    if (k === 'w' && n === 1) { f.C(h, 34, 2, 146, ['x']); f.hl(312, 88, a[0], 'd', { s: 32 }); }
    else if (k === 'w') { const W = 440 / n, z = n > 3 ? 84 : n > 2 ? 104 : 118; cs.forEach((c, i) => { f.C(c, W * (i + .5) - z / 2, n > 3 ? 20 : n > 2 ? 10 : 0, z, ['xdvx'[i]]); f.T(W * (i + .5), 142, a[i], 'xdvx'[i], { a: 'middle', s: 24, r: 0 }); if (i) f.T(W * i, 74, '+', 'c', { a: 'middle', s: 32, r: 0 }); }); }
    else if (k === 'k') { const L = a.map((e, i) => e ? i : -1).filter(i => i >= 0), pal = a.map(() => 'x'); L.forEach((i, j) => { pal[i] = L.length > 1 ? 'xd'[j] : 'd'; }); f.C(h, 22, 0, 150, pal, grp); L.forEach((i, j) => { const y = L.length > 1 ? 36 + j * 80 : 76; f.I(a[i][0], 236, y, 1.25, pal[i]); f.T(276, y + 9, a[i][1], pal[i], { s: 27, r: 0 }); }); if (L.length > 1) f.T(236, 85, '+', 'c', { a: 'middle', s: 26, r: 0 }); }
    else if (k === 'p') { f.C(h, 22, 0, 150, ['x']); f.I(a[0], 312, 58, 2, 'd'); f.T(312, 138, a[1], 'd', { a: 'middle', s: 25, r: 0 }); }
    else { if (n === 1) f.C(h, 2, 12, 118, ['d']); else cs.forEach((c, i) => f.C(c, i * 64, 36, 68, ['d'])); f.Y(136, 4, 300, a[0], a[1], a[2], h); }
    f.s(snd); f.N(4, 158, 436, 158); const N = tn.length, b = hv && N < 4 ? 1 : 0; // bốn âm tiết thì âm Hán Việt đã ghi dưới từng chữ
    if (b) { f.T(98, 206, hv, 'x', { a: 'middle', s: hv.length > 9 ? 27 : 33, r: 0 }); f.A(180, 196, 220, 196, 'c', { z: 9 }); }
    f.T(b ? (N > 2 ? 280 : 290) : 150, 206, py, 'd', { a: 'middle', s: N > 3 ? 32 : N > 2 ? 25 : py.length > 9 ? 27 : 34, r: 0 }); const w = [46, 32, 22, 18][N - 1], x0 = 438 - N * (w + 8); tn.forEach((t, i) => f.G(t, x0 + i * (w + 8), 176, w, 34));
  }
  const blob = (x, y, q) => { const P = []; for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2, k = q * rr(.86, 1.12); P.push(n1(x + k * Math.cos(t)) + ' ' + n1(y + k * Math.sin(t))); } return 'M' + P.join('L') + 'Z'; };
  /* cắt nhau của hai đường thẳng */
  const cut = (p, q) => { const [a, b, c, d] = p, [e, g, h, i] = q, D = (a - c) * (g - i) - (b - d) * (e - h), t = ((a - e) * (g - i) - (b - g) * (e - h)) / D; return [a + t * (c - a), b + t * (d - b)]; };
  const cache = new Map(); const NET = {};
  function build(id) {
    if (cache.has(id)) return cache.get(id); const fn = HINH[id] || khuon(id); if (!fn) return null;
    seed(id); const f = kit(fn.w || 440, fn.h || 290); fn(f); const B = { w: f.w, h: f.h, steps: f.steps.filter(s => s.it.length || s.cap) }; cache.set(id, B); return B;
  }
  const escT = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const sub = (t, s) => escT(t).replace(/_(\w+|\*)/g, (_, k) => `<tspan dy="${n1(s * .2)}" font-size="${n1(s * .68)}">${k}</tspan><tspan dy="${-n1(s * .2)}">\u200b</tspan>`).replace(/\^(\w+|\*)/g, (_, k) => `<tspan dy="${-n1(s * .32)}" font-size="${n1(s * .68)}">${k}</tspan><tspan dy="${n1(s * .32)}">\u200b</tspan>`);
  const node = (i, n) => i.k === 'g' ? `<g data-i="${n}" transform="${i.tf}"><path d="${i.d}" class="n${i.c}"/></g>` : i.k === 't' ? `<text data-i="${n}" x="${n1(i.x)}" y="${n1(i.y)}" font-size="${i.s}" ${i.a !== 'start' ? `text-anchor="${i.a}"` : ''} ${i.r ? `transform="rotate(${n1(i.r)} ${n1(i.x)} ${n1(i.y)})"` : ''} class="t${i.c}">${sub(i.t, i.s)}</text>` : `<path data-i="${n}" d="${i.d}" class="n${i.c}"/>`;
  /* hình tĩnh: đủ mọi bước */
  function svg(id, o = {}) {
    const B = build(id); if (!B) return ''; let n = 0; const hl = [], rest = []; B.steps.forEach((s, k) => s.it.forEach(i => { (i.c === 'h' ? hl : rest).push(node(i, n++)); }));
    return `<svg viewBox="0 0 ${B.w} ${B.h}" role="img" aria-label="${askEscV(B.steps.map(s => s.cap).filter(Boolean).join('. '))}">${hl.join('')}${rest.join('')}${o.pen ? '<g class="but" style="visibility:hidden"><path d="M0 0L3 -9L26 -39L33 -34L10 -4Z"/><path d="M0 0L3 -9L10 -4Z" class="ngoi"/></g>' : ''}</svg>`;
  }
  const askEscV = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const capHTML = s => askEscV(s).replace(/\^\*/g, '<sup>&#42;</sup>').replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/_(\w)/g, '<sub>$1</sub>').replace(/\^(\w)/g, '<sup>$1</sup>');
  function html(id, o = {}) {
    const B = build(id); if (!B) return ''; const caps = B.steps.filter(s => s.cap);
    return `<figure class="vo${o.mini ? ' nho' : ''}" data-ve="${id}">${svg(id, { pen: !o.mini })}${o.mini ? '' : `<ol class="loi">${B.steps.map((s, k) => s.cap ? `<li data-b="${k}" class="${s.bay ? 'bay' : ''}">${capHTML(s.cap)}</li>` : '').join('')}</ol><button class="lai" data-lai aria-label="Vẽ lại từ đầu">Vẽ lại</button>`}</figure>`;
  }
  /* cho bút chạy */
  const live = new WeakMap(); let cpn = 0;
  function play(fig) {
    const id = fig.dataset.ve, B = build(id); if (!B || fig.classList.contains('nho')) return; if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const nodes = []; fig.querySelectorAll('[data-i]').forEach(e => nodes[+e.dataset.i] = e); const pen = fig.querySelector('.but'), svgEl = fig.querySelector('svg');
    const TL = []; let t = 0, n = 0; const ends = [];
    B.steps.forEach((s, k) => {
      const t0 = t; s.it.forEach(i => { const base = k === 0 && !s.cap && !fig.dataset.ca; const d = base ? 0 : i.k === 'g' ? Math.max(130, Math.min(420, i.L * 2.6)) : i.k === 't' ? Math.max(120, i.t.length * 26) : i.k === 'd' ? 90 : i.c === 'h' ? Math.max(200, i.L * 2) : Math.max(28, Math.min(620, 60 + i.L * 1.55)) * (i.c === 'c' ? .45 : 1); TL.push({ i, n: n++, a: t, b: t + d, k }); t += d + (base || i.c === 'c' ? 0 : 34); });
      if (s.cap) t = Math.max(t, t0 + 500 + s.cap.length * 34) + 160; ends.push(t); // kịp đọc lời giảng rồi mới vẽ tiếp
    });
    TL.forEach(x => { if (x.b > x.a) nodes[x.n].style.visibility = 'hidden'; }); const li = [...fig.querySelectorAll('.loi li')]; li.forEach(e => e.classList.remove('on')); fig.classList.add('dang');
    const st = { T: 0, last: performance.now(), ends, j: 0, tmp: null }; live.set(fig, st);
    const show = x => { const e = nodes[x.n]; e.style.visibility = ''; e.style.clipPath = ''; };
    const fin = () => { TL.forEach(show); st.tmp?.remove(); li.forEach(e => e.classList.add('on')); pen.style.visibility = 'hidden'; fig.classList.remove('dang'); live.delete(fig); };
    const tickF = now => {
      if (live.get(fig) !== st) return; if (!fig.isConnected) { live.delete(fig); return; }
      st.T += Math.min(60, now - st.last); st.last = now;
      while (st.j < TL.length && TL[st.j].b <= st.T) { show(TL[st.j]); if (st.tmp) { st.tmp.remove(); st.tmp = null; } st.j++; }
      const cur = TL[st.j]; li.forEach(e => { const k = +e.dataset.b, s0 = k ? ends[k - 1] : 0; if (st.T >= s0) e.classList.add('on'); });
      if (!cur && st.T >= ends[ends.length - 1]) return fin();
      if (cur && st.T >= cur.a) {
        const q = (st.T - cur.a) / (cur.b - cur.a), i = cur.i; let x, y; pen.style.visibility = ''; pen.setAttribute('class', 'but b' + i.c);
        if (i.k === 't') { const e = nodes[cur.n]; e.style.visibility = ''; e.style.clipPath = `inset(-20% ${Math.round(100 - q * 100)}% -30% -5%)`; const w = i.t.length * i.s * .46; x = i.x + (i.a === 'end' ? -w : i.a === 'middle' ? -w / 2 : 0) + w * q; y = i.y - (Math.sin(st.T / 22) + 1) * i.s * .2; }
        else if (i.k === 'd') { x = i.x; y = i.y; nodes[cur.n].style.visibility = ''; }
        else if (i.k === 'g') { const N = i.m.length - 1, m = q * N, a = Math.floor(m), g = m - a, p = i.m[a], p2 = i.m[Math.min(N, a + 1)], X = p[0] + (p2[0] - p[0]) * g, Y = p[1] + (p2[1] - p[1]) * g; x = i.x + X * i.z; y = i.y + (900 - Y) * i.z;
          if (!st.tmp) { const NS = 'http://www.w3.org/2000/svg', id = 'cp' + (++cpn); st.tmp = document.createElementNS(NS, 'g'); st.tmp.setAttribute('transform', i.tf); st.tmp.innerHTML = `<clipPath id="${id}"><path d="${i.d}"/></clipPath><polyline class="v${i.c}" clip-path="url(#${id})" stroke-width="170"/>`; nodes[cur.n].after(st.tmp); }
          st.tmp.lastChild.setAttribute('points', i.m.slice(0, a + 1).map(z => z.join(',')).join(' ') + ` ${Math.round(X)},${Math.round(Y)}`); }
        else { const m = q * (i.C.length - 1), a = Math.floor(m), g = m - a, p = i.C[a], p2 = i.C[Math.min(i.C.length - 1, a + 1)]; x = p[0] + (p2[0] - p[0]) * g; y = p[1] + (p2[1] - p[1]) * g; if (!st.tmp) { st.tmp = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); st.tmp.setAttribute('class', 'v' + i.c); st.tmp.setAttribute('stroke-width', i.w * .9); nodes[cur.n].after(st.tmp); } st.tmp.setAttribute('points', i.C.slice(0, a + 1).map(z => z.join(',')).join(' ') + ` ${n1(x)},${n1(y)}`); }
        pen.setAttribute('transform', `translate(${n1(x)} ${n1(y)})`);
      } else if (st.T < (cur ? cur.a : 1e9)) pen.style.visibility = 'hidden';
      requestAnimationFrame(tickF);
    };
    requestAnimationFrame(tickF);
  }
  /* chạm: xong ngay bước đang vẽ */
  function skip(fig) { const s = live.get(fig); if (!s) return false; const e = s.ends.find(x => x > s.T + 30); s.T = e ?? 1e9; return true; }
  const dur = id => { const B = build(id); return B ? B.steps.reduce((a, s) => a + s.cap.length, 0) : 0; };
  return { NET, cap: capHTML, build, svg, html, play, skip, cut, live: f => live.has(f), dur, reset: () => cache.clear() };
})();
document.addEventListener('click', e => { const f = e.target.closest?.('.vo[data-ve]'); if (!f || f.classList.contains('nho')) return; if (e.target.closest('[data-lai]')) return VE.play(f); VE.skip(f); });

{
/* 30 hình cho phần sư phụ giảng. Mỗi hình tự kể được ý chính; phần chữ đầy đủ nằm trong "Đọc kĩ hơn". */
const M = { a: 'middle', r: 0 };
H('g1', 'Bạn đi nhận lại họ hàng.', f => {
  f.s('Hơn *một nghìn năm trước*, hai bên đọc chung một giọng.').C('人', 176, 0, 88, ['x']).T(220, 100, 'giọng đời Đường', 'c', { ...M, s: 19 });
  f.s('Người Việt giữ lại thành *nhân*. Phương Bắc đổi dần thành *rén*.').A(176, 62, 92, 128, 'x', { b: .12 }).A(264, 62, 348, 128, 'd', { b: -.12 }).T(80, 166, 'nhân', 'x', { ...M, s: 38 }).T(80, 190, 'Việt Nam', 'c', { ...M, s: 17 }).T(360, 166, 'rén', 'd', { ...M, s: 38 }).T(360, 190, 'Trung Quốc', 'c', { ...M, s: 17 });
  f.s('Bạn không học từ số không, bạn đi *nhận lại họ hàng*.').N(130, 154, 196, 154).N(246, 154, 316, 154).I('tim', 220, 154, 1, 'd');
}, { h: 200 });
H('g2', 'Gạch cái đuôi đi là ra giọng bên kia.', f => {
  const W = [['bấ', 't', 'bù'], ['nhấ', 't', 'yī'], ['họ', 'c', 'xué'], ['lự', 'c', 'lì']];
  f.s('Viết âm Hán Việt ra, rồi *gạch cái đuôi* đi.'); W.forEach(([a, b], i) => { const x = 56 + i * 109; f.T(x + 8, 46, a, 'x', { a: 'end', s: 36, r: 0 }).T(x + 9, 46, b, 'c', { s: 36, r: 0 }); f.L(x + 4, 50, x + 32, 20, 'd', { w: 3.2 }); });
  f.s('Còn lại gần như chính là giọng bên kia.'); W.forEach(([, , c], i) => { const x = 56 + i * 109; f.A(x + 6, 62, x + 6, 92, 'c'); f.T(x + 6, 124, c, 'd', { ...M, s: 34 }); });
  f.s('Soát 572 chữ có đuôi p, t, c, ch thì *569 chữ rụng sạch*.').B(20, 150, 400, 24, 'x').K(22, 152, 394, 20, 'x', { g: 11 }).T(220, 198, '569 trên 572', 'x', { ...M, s: 21 });
}, { h: 206 });
H('g3', 'Đưa ngón tay theo giọng.', f => {
  const N = [['mā', 'bình', 'Thanh 1, *bình kiếm*: giữ ngang tầm mắt, giọng cao và phẳng.'], ['má', 'thăng', 'Thanh 2, *thăng kiếm*: vung lên vai, giọng như hỏi “hả?”.'], ['mǎ', 'trầm', 'Thanh 3, *trầm kiếm*: hạ sát đất, giọng chìm xuống.'], ['mà', 'trảm', 'Thanh 4, *trảm*: chém thẳng xuống, giọng dứt khoát.']];
  N.forEach(([p, t, c], i) => { const x = 18 + i * 106; f.s(c); f.T(x + 42, 36, p, 'x', { ...M, s: 34 }); f.G(i + 1, x + 6, 58, 72, 68, 'd', { w: 5 }); f.T(x + 42, 158, t, 'x', { ...M, s: 22 }); });
}, { h: 170 });
H('g4', 'Dấu tiếng Việt đoán được thanh tiếng Trung.', f => {
  f.s('*Dấu hỏi* gần như luôn thành *thanh 3*.').T(52, 44, 'cẩu', 'x', { ...M, s: 32 }).T(52, 84, 'tiểu', 'x', { ...M, s: 32 }).A(92, 58, 128, 58, 'c').G(3, 142, 36, 50, 42).T(168, 114, 'gǒu, xiǎo', 'd', { ...M, s: 21 });
  f.s('*Dấu nặng* gần như luôn thành *thanh 4*.').T(276, 44, 'đại', 'x', { ...M, s: 32 }).T(276, 84, 'phạ', 'x', { ...M, s: 32 }).A(314, 58, 350, 58, 'c').G(4, 364, 36, 50, 42).T(390, 114, 'dà, pà', 'd', { ...M, s: 21 });
  f.s('Đếm trên chữ thường gặp: đúng *94%* và *92%*.'); [[20, 94], [244, 92]].forEach(([x, p]) => { f.B(x, 134, 176, 20, 'x', { w: 1.8 }).K(x + 2, 136, 172 * p / 100, 16, 'x', { g: 9 }).T(x + 88, 180, p + '%', 'x', { ...M, s: 23 }); });
}, { h: 188 });
H('g5', 'Chữ có móc thì không trôi.', f => {
  const song = y => f.P([[8, y], [50, y - 7], [92, y], [134, y + 7], [176, y], [218, y - 7], [260, y], [302, y + 7], [344, y], [386, y - 7], [432, y]], 'c', { w: 1.8 });
  f.s('Trí nhớ như con sông: chữ lạ thả xuống là *trôi mất*.'); song(64); song(156); f.C('来', 236, 74, 62, ['x']).A(308, 108, 420, 112, 'c', { b: .08 }).T(364, 92, 'trôi', 'c', { ...M, s: 22 });
  f.s('Buộc nó vào một từ bạn biết sẵn thì nó *ở lại*.').L(40, 32, 40, 150, 'x', { w: 6 }).T(56, 40, 'cung cấp', 'x', { s: 25, r: 0 }).P([[42, 70], [70, 62], [92, 84], [112, 98]], 'd', { w: 3 }).C('给', 112, 76, 66, ['d']);
}, { h: 172 });
H('g6', 'Tên bạn vốn đã là chữ Hán.', f => {
  const R = [['Nguyễn', '阮', 'Ruǎn'], ['Trần', '陈', 'Chén'], ['Lê', '黎', 'Lí']];
  f.s('Phần lớn họ và tên người Việt vốn là *chữ Hán*.'); R.forEach(([a], i) => f.T(24, 44 + i * 58, a, 'x', { s: 31, r: 0 }));
  f.s('Chỉ việc đọc sang *âm bên kia*, khỏi nhờ ai đặt tên.'); R.forEach(([, c, p], i) => { const y = 34 + i * 58; f.A(150, y, 194, y, 'c').T(236, y + 14, c, 'x', { ...M, s: 42 }).T(286, y + 11, p, 'd', { s: 31, r: 0 }); });
}, { h: 182 });
H('g7', 'Ngang, chém, ngang, chém.', f => {
  const N = ['一', '二', '三', '四'], P = ['yī', 'èr', 'sān', 'sì'];
  f.s('Bước chân trái, chân phải: đếm thầm *một, hai, ba, bốn*.'); N.forEach((c, i) => { const x = 60 + i * 106; f.O(x, 160 + (i % 2 ? 14 : -4), 9, 17, 'x', { w: 2.2 }).T(x, 46, c, 'x', { ...M, s: 42 }); });
  f.s('Thanh của bốn số khớp luôn với nhịp: *ngang, chém, ngang, chém*.'); N.forEach((c, i) => { const x = 60 + i * 106; f.G(i % 2 ? 4 : 1, x - 25, 66, 50, 32).T(x, 122, P[i], 'd', { ...M, s: 23 }); });
}, { h: 196 });
H('g8', 'Mười số bạn thuộc từ bé.', f => {
  f.s('Năm số *có đuôi* thì rụng cả năm.'); [['nhấ', 't', 'yī'], ['lụ', 'c', 'liù'], ['thấ', 't', 'qī'], ['bá', 't', 'bā'], ['thậ', 'p', 'shí']].forEach(([a, b, p], i) => { const y = 32 + i * 34; f.T(64, y, a, 'x', { a: 'end', s: 28, r: 0 }).T(65, y, b, 'c', { s: 28, r: 0 }).L(62, y + 3, 82, y - 18, 'd', { w: 2.6 }).A(98, y - 8, 124, y - 8, 'c').T(136, y, p, 'd', { s: 28, r: 0 }); });
  f.s('*Tam* đổi m thành n. *Ngũ, cửu* là thanh 3. *Nhị, tứ* là thanh 4.').N(210, 10, 210, 178); [['tam', 'sān', 0], ['ngũ', 'wǔ', 3], ['cửu', 'jiǔ', 3], ['nhị', 'èr', 4], ['tứ', 'sì', 4]].forEach(([a, p, t], i) => { const y = 32 + i * 34; f.T(230, y, a, 'x', { s: 28, r: 0 }).A(290, y - 8, 316, y - 8, 'c').T(328, y, p, 'd', { s: 28, r: 0 }); if (t) f.G(t, 392, y - 19, 30, 19, 'd', { w: 2.8, k: 0 }); });
}, { h: 184 });
H('g9', 'Nhìn bộ thủ trước, đoán chuyện sau.', f => {
  f.s('Gặp chữ lạ, đừng nhìn cả chữ. *Soi cái bộ* trước.').C('说', 14, 26, 116, ['d', 'x'], '001111111').kinh(46, 84, 38, 'c');
  f.s('Cái bộ *mách* bạn chữ này nói về chuyện gì.'); [['口', 'mieng', 'miệng'], ['亻', 'nguoi', 'người'], ['女', 'me', 'phụ nữ'], ['忄', 'tim', 'trong lòng'], ['犭', 'cho', 'con thú'], ['钅', 'xu', 'kim loại']].forEach(([r, i, t], k) => { const x = 196 + (k % 3) * 88, y = 30 + (k / 3 | 0) * 98; f.T(x - 20, y + 16, r, 'd', { ...M, s: 36 }).I(i, x + 22, y + 4, .78, 'x').T(x, y + 52, t, 'x', { ...M, s: 18 }); });
}, { h: 190 });
H('g10', 'Nhớ là muốn mà không với tới.', f => {
  f.s('Trong 想 có *trái tim*. Tiếng Trung dùng một chữ cho cả hai việc.').C('想', 164, 22, 112, ['x', 'd'], '0000000001111');
  f.s('想吃 là *muốn ăn*.').A(160, 88, 112, 88, 'c').I('com', 66, 72, 1.5, 'x').T(66, 134, 'muốn ăn', 'x', { ...M, s: 23 });
  f.s('想家 là *nhớ nhà*. Nhớ là muốn mà không với tới.').A(284, 88, 332, 88, 'c').I('nha', 376, 72, 1.4, 'x').T(376, 134, 'nhớ nhà', 'x', { ...M, s: 23 });
}, { h: 152 });
H('g11', 'Che lại rồi tự nhớ, đừng chép.', f => {
  f.s('Nhóm một *nhìn đi nhìn lại* chữ mẫu.'); for (let i = 0; i < 8; i++) f.T(30 + (i % 4) * 38, 42 + (i / 4 | 0) * 42, '我', 'x', { ...M, s: 32 });
  f.s('Nhóm hai *che chữ đi*, tự hình dung lại, rồi mở ra so.').N(218, 12, 218, 170).B(246, 14, 74, 74, 'x').K(248, 16, 70, 70, 'c', { g: 8 }).A(328, 50, 350, 50, 'c').C('我', 354, 12, 76, ['d']);
  f.s('Hôm sau, nhóm *che lại* viết đúng hơn, mà chính họ cũng không ngờ.').T(86, 128, 'hôm sau', 'c', { ...M, s: 18 }).T(86, 164, 'nhớ ít', 'x', { ...M, s: 25 }).T(336, 128, 'hôm sau', 'c', { ...M, s: 18 }).hl(336, 160, 'nhớ nhiều hơn', 'd', { s: 26, w: 160 });
}, { h: 176 });
H('g12', 'Ba âm đọc bằng miệng cười.', f => {
  f.s('Cả ba đọc bằng *miệng cười*, đầu lưỡi tì sau răng dưới.').P([[24, 72], [58, 56], [92, 52], [126, 56], [160, 72]], 'x', { w: 2.4 }).P([[24, 72], [56, 98], [92, 106], [128, 98], [160, 72]], 'x', { w: 2.4 }).P([[36, 72], [92, 68], [148, 72]], 'c', { w: 1.6 }).P([[48, 84], [70, 80], [92, 79], [114, 80], [136, 84]], 'd', { w: 5 }).A(14, 76, 2, 62, 'c').A(170, 76, 182, 62, 'c').T(92, 134, 'môi bè ra', 'c', { ...M, s: 19 });
  f.s('*j* gần như “ch” của mình.').T(224, 42, 'j', 'd', { s: 36, r: 0 }).T(258, 42, 'gần như “ch”', 'x', { s: 24, r: 0 });
  f.s('*q* là j bật thêm hơi, tay trước miệng thấy gió.').T(224, 90, 'q', 'd', { s: 36, r: 0 }).T(258, 88, '“ch” + gió', 'x', { s: 24, r: 0 }).I('gio', 390, 80, .9, 'c');
  f.s('*x* như “x” của mình, mà mềm hơn.').T(224, 136, 'x', 'd', { s: 36, r: 0 }).T(258, 136, '“x” thật mềm', 'x', { s: 24, r: 0 });
}, { h: 150 });
H('g13', 'Bốn đuôi dồn về hai.', f => {
  const L = [['thiên', 'n', 32], ['tam', 'm', 76], ['phong', 'ng', 120], ['linh', 'nh', 164]];
  f.s('Đuôi *n* giữ nguyên, đuôi *m* cũng về n.'); L.slice(0, 2).forEach(([w, d, y], i) => { f.T(20, y, w, 'x', { s: 27, r: 0 }).T(146, y, d, i ? 'd' : 'x', { ...M, s: 30 }).A(172, y - 8, 256, 48, i ? 'd' : 'c'); }); f.O(280, 50, 22, 20, 'x').T(280, 60, 'n', 'x', { ...M, s: 32 }).T(318, 58, 'tiān, sān', 'd', { s: 25, r: 0 });
  f.s('Đuôi *ng* giữ nguyên, đuôi *nh* cũng về ng.'); L.slice(2).forEach(([w, d, y], i) => { f.T(20, y, w, 'x', { s: 27, r: 0 }).T(146, y, d, i ? 'd' : 'x', { ...M, s: 30 }).A(172, y - 8, 256, 136, i ? 'd' : 'c'); }); f.O(280, 138, 24, 20, 'x').T(280, 147, 'ng', 'x', { ...M, s: 30 }).T(318, 146, 'fēng, líng', 'd', { s: 25, r: 0 });
  f.s('Bốn luật này đúng từ *96% tới 99%*.');
}, { h: 178 });
H('g14', 'Quang Âm Chi Ngoại, Vô Thanh Chi Ngoại.', f => {
  f.s('光 sáng với 阴 râm nối nhau mà trôi: đó là *thời gian*.').T(66, 48, '光', 'd', { ...M, s: 50 }).T(162, 48, '阴', 'x', { ...M, s: 50 }).I('matroi', 66, 90, .9, 'd').I('may', 162, 92, .9, 'x').P([[40, 118], [70, 124], [114, 120], [158, 124], [188, 118]], 'c').T(114, 146, 'thời gian', 'x', { ...M, s: 23 });
  f.s('之 là chữ *của* đời xưa, 外 là *ngoài*.').T(276, 48, '之', 'x', { ...M, s: 50 }).T(372, 48, '外', 'x', { ...M, s: 50 }).T(276, 92, 'của', 'x', { ...M, s: 24 }).T(372, 92, 'ngoài', 'x', { ...M, s: 24 });
  f.s('App này là *无声之外*: bên ngoài chốn không có tiếng nói.').hl(324, 146, '无声之外', 'd', { s: 30, w: 134 });
}, { h: 158 });
H('g15', 'Có mũ là bán, không mũ là mua.', f => {
  f.s('买, mãi, *mua*: không đội gì trên đầu.').C('买', 30, 0, 108, ['x']).T(84, 132, 'mãi, mǎi', 'x', { ...M, s: 24 }).G(3, 146, 40, 40, 34);
  f.s('卖, mại, *bán*: đội 十 như đội hàng ra chợ.').C('卖', 250, 0, 108, ['d', 'x'], '00111111').T(304, 132, 'mại, mài', 'x', { ...M, s: 24 }).G(4, 370, 40, 40, 34);
  f.s('Ghép lại, *买卖* là chuyện buôn bán.').hl(204, 178, '买卖', 'x', { s: 34, w: 86 });
}, { h: 192 });
H('g16', 'Nghe quen mà nghĩa khác.', f => {
  const R = [['博士', 'bác sĩ', 'tiến sĩ'], ['表情', 'biểu tình', 'nét mặt'], ['困难', 'khốn nạn', 'khó khăn']];
  f.s('Đọc Hán Việt lên thì tưởng là *người quen*.'); R.forEach(([z, a], i) => { const y = 42 + i * 54; f.T(16, y + 2, z, 'x', { s: 34, r: 0 }).T(108, y, a, 'x', { s: 26, r: 0 }); });
  f.s('Hóa ra nghĩa *khác hẳn*.'); R.forEach(([, a, b], i) => { const y = 42 + i * 54; f.L(104, y - 8, 114 + a.length * 12, y - 10, 'd', { w: 2.8 }).A(236, y - 9, 270, y - 9, 'c').T(284, y, b, 'd', { s: 28, r: 0 }); });
  f.s('Ai nói 我很困难 thì *đừng giận*, họ đang than khổ thôi.');
}, { h: 164 });
H('g17', 'Lưỡi thẳng là 四, lưỡi cong là 十.', f => {
  const mieng = (x, cong) => { f.P([[x, 34], [x + 40, 20], [x + 92, 22], [x + 124, 44]], 'x', { w: 2.2 }).L(x + 8, 40, x + 8, 58, 'x', { w: 5 }).L(x + 8, 78, x + 8, 94, 'x', { w: 5 }); return cong ? f.P([[x + 124, 104], [x + 92, 100], [x + 62, 92], [x + 42, 66], [x + 48, 40]], 'd', { w: 6 }) : f.P([[x + 124, 104], [x + 92, 88], [x + 56, 78], [x + 18, 70]], 'd', { w: 6 }); };
  f.s('*四 sì*: đầu lưỡi duỗi thẳng, sát sau răng.'); mieng(30, 0); f.T(94, 142, '四 sì', 'x', { ...M, s: 31 });
  f.s('*十 shí*: đầu lưỡi cong lên phía vòm miệng.'); mieng(262, 1); f.T(326, 142, '十 shí', 'x', { ...M, s: 31 });
  f.s('Đọc chậm trước đã: *四是四，十是十*.');
}, { h: 156 });
H('g18', 'Gặp lại đúng lúc sắp quên.', f => {
  const g = f.ax2(44, 150, 384, 138, 'nhớ', 'ngày');
  f.s('Nhồi một đêm: hôm sau *tụt dốc*.').P([[44, 26], [66, 78], [110, 112], [190, 130], [300, 138], [410, 141]], 'x', { w: 3 }).T(300, 126, 'nhồi một đêm', 'x', { ...M, s: 20 });
  f.s('Gặp lại lúc *sắp quên*, mỗi lần quên một chậm hơn.'); const D = [58, 74, 104, 162, 276]; let y0 = 32, x0 = 46; D.concat(420).forEach((x, i) => { const y1 = Math.min(74, 58 + i * 1), xe = i < 5 ? x : 420; f.P([[x0, 30], [x0 + (xe - x0) * .5, 30 + (y1 - 30) * (i < 5 ? .7 : .4)], [xe, i < 5 ? y1 : 50]], 'd', { w: 2.8 }); if (i < 5) { f.L(xe, y1, xe, 30, 'd', { w: 1.8 }); x0 = xe; } });
  f.s('App tính sẵn ngày gặp lại: *1, 2, 4, 8, 16* ngày.'); [1, 2, 4, 8, 16].forEach((d, i) => f.T(D[i] + (i < 2 ? i * 3 - 2 : 0), 170, d, 'd', { ...M, s: 18 }));
}, { h: 178 });
H('g19', 'Học rồi phải tập, như chim tập bay.', f => {
  f.s('*学* là nhận vào.').C('学', 18, 14, 104, ['x']).T(70, 142, 'học: nhận vào', 'x', { ...M, s: 22 });
  f.s('*习* xưa có đôi cánh: chim non *vỗ đi vỗ lại* mới bay được.').T(146, 80, '+', 'c', { ...M, s: 32 }).C('习', 168, 14, 104, ['d']).T(220, 142, 'tập: vỗ cánh', 'd', { ...M, s: 22 });
  const q = (a, b) => [360 + a, 66 + b]; f.P([q(-26, 14), q(-8, 24), q(16, 18), q(26, 4), q(14, -4), q(-2, 2), q(-26, 14)], 'x', { ds: 3 }).O(...q(26, -6), 9, 8, 'x').Z([q(34, -8), q(44, -5), q(34, -2)], 'x').D(...q(28, -8), 'x', 1.6).P([q(2, 4), q(-6, -22), q(-26, -34), q(-18, -12), q(-12, 6)], 'd', { ds: 3 }).P([q(8, 2), q(14, -24), q(34, -40), q(24, -16), q(14, 0)], 'd', { ds: 3 }).L(...q(-2, 24), ...q(-4, 34), 'x').L(...q(8, 23), ...q(8, 33), 'x').P([q(-40, -4), q(-48, 6), q(-42, 18)], 'c').P([q(50, -30), q(58, -18), q(54, -6)], 'c');
  f.s('Tối gấp sổ, gọi lại năm chữ: đó là *tập*.');
}, { h: 152 });
H('g20', 'Cùng hai mảnh, xếp khác là chữ khác.', f => {
  f.s('Hai mảnh: *亡* là mất, *心* là trái tim.').T(200, 44, '亡', 'x', { ...M, s: 40 }).T(200, 72, 'mất', 'x', { ...M, s: 19 }).I('tim', 248, 32, .9, 'd').T(248, 72, 'tim', 'd', { ...M, s: 19 });
  f.s('Tim nằm *dưới*: 忘, quên.').C('忘', 34, 34, 104, ['x', 'd'], '0001111').T(86, 162, 'quên, wàng', 'x', { ...M, s: 23 }).A(176, 58, 144, 78, 'c');
  f.s('Tim đứng *bên cạnh*: 忙, bận. Bận quá thì mất lòng.').C('忙', 302, 34, 104, ['d', 'x'], '000111').T(354, 162, 'bận, máng', 'x', { ...M, s: 23 }).A(270, 58, 300, 78, 'c');
}, { h: 172 });
H('g21', 'Thấy trái tim là chuyện trong lòng.', f => {
  f.s('Tim nằm *dưới*, giữ nguyên hình 心.').I('tim', 220, 88, 1.6, 'd').C('想', 24, 0, 84, ['x', 'd'], '0000000001111').C('忘', 24, 88, 84, ['x', 'd'], '0001111').A(186, 72, 122, 48, 'c').A(186, 104, 122, 126, 'c');
  f.s('Tim đứng *bên trái*, co lại thành 忄.').C('怕', 336, 0, 84, ['d', 'x'], '00011111').C('懂', 336, 88, 84, ['d', 'x'], '000111111111111').A(254, 72, 326, 46, 'c').A(254, 104, 326, 126, 'c');
  f.s('Nghĩ, nhớ, quên, sợ, hiểu: người xưa giao hết cho *trái tim*.');
}, { h: 178 });
H('g22', 'Sống tới già, học tới già.', f => {
  f.s('Đường thì dài. *活到老*: sống tới già.').P([[10, 158], [110, 142], [220, 146], [330, 132], [430, 138]], 'x', { w: 2.6 }).I('con', 56, 124, 1.05, 'x').I('nguoi', 196, 116, 1.35, 'x').I('gia', 376, 106, 1.4, 'x').A(92, 116, 148, 112, 'c').A(242, 110, 322, 104, 'c');
  f.s('*学到老*: học tới già. Cuốn sổ đi theo suốt đường.'); [[82, 92], [236, 84], [412, 60]].forEach(([x, y]) => f.B(x - 9, y - 12, 19, 24, 'd', { w: 2 }).L(x - 4, y - 12, x - 4, y + 12, 'd', { w: 1.5 }));
  f.hl(220, 34, '活到老，学到老', 'd', { s: 31, w: 232 });
}, { h: 168 });
H('g23', 'Hai giọng xa nhau nghìn năm, vần vẫn khớp.', f => {
  f.s('Trăng rọi trước giường, ngỡ là *sương* trên mặt đất.').B(26, 12, 74, 70, 'x').L(63, 12, 63, 82, 'x', { w: 1.6 }).L(26, 46, 100, 46, 'x', { w: 1.6 }).O(82, 30, 9, 9, 'd').N(40, 92, 74, 146).N(88, 92, 134, 146).L(16, 150, 166, 150, 'x').Z([[112, 118], [112, 146]], 'x').Z([[112, 128], [162, 128], [162, 146]], 'x').P([[114, 126], [122, 118], [134, 120], [138, 127]], 'x');
  f.s('Đọc giọng nào thì ba câu cũng *chung một vần*.'); [['光', 'quang', 'guāng'], ['霜', 'sương', 'shuāng'], ['乡', 'hương', 'xiāng']].forEach(([z, a, b], i) => { const y = 40 + i * 46; f.T(214, y + 4, z, 'x', { ...M, s: 36 }).T(244, y, a, 'x', { s: 25, r: 0 }).T(336, y, b, 'd', { s: 25, r: 0 }); });
}, { h: 160 });
H('g24', 'Nói 朋, giấy phải bay. Nói 不, giấy nằm im.', f => {
  const mat = x => f.P([[x, 24], [x + 30, 20], [x + 44, 44], [x + 56, 62], [x + 46, 68], [x + 52, 78], [x + 44, 84], [x + 48, 94], [x + 34, 110], [x + 26, 128]], 'x', { w: 2.4 }).D(x + 28, 48, 'x', 2.4);
  f.s('*朋 péng*: hơi bật mạnh, tờ giấy *bay*.'); mat(18); f.A(78, 82, 112, 78, 'd').A(78, 92, 110, 96, 'd').P([[124, 24], [128, 50], [146, 78], [176, 96]], 'x', { w: 3 }).T(96, 152, 'p t k q ch c', 'd', { ...M, s: 24 });
  f.s('*不 bù*: không bật hơi, giấy *nằm im*.'); mat(248); f.L(330, 22, 330, 122, 'x', { w: 3 }).T(326, 152, 'b d g j zh z', 'x', { ...M, s: 24 });
  f.s('“t” bên đó là *“th”* bên mình, “d” bên đó là *“t”*, “g” là *“c”*.');
}, { h: 164 });
H('g25', 'Lên giọng thì hỏi, chém xuống thì chắc.', f => {
  f.s('*真的吗？* lên giọng: thật á?').noi2(104, 42, 86, 30, '真的吗？', 'x', { s: 31 }).G(2, 78, 92, 52, 34, 'd').T(104, 156, 'thật á?', 'x', { ...M, s: 24 });
  f.s('*真的！* chém nhẹ xuống: thật!').noi2(336, 42, 70, 30, '真的！', 'x', { s: 31, u: 1 }).G(4, 310, 92, 52, 34, 'd').T(336, 156, 'thật!', 'x', { ...M, s: 24 });
  f.s('*在* đứng trước động từ là *đang*: 狗在吃我, chó đang ăn ta.');
}, { h: 166 });
H('g26', 'Những câu hét trong một cảnh đánh nhau.', f => {
  const R = [['上！', 'xông lên'], ['住手！', 'dừng tay'], ['别动！', 'đứng im'], ['救命！', 'cứu mạng'], ['你敢！', 'ngươi dám à'], ['快走！', 'đi mau'], ['够了！', 'đủ rồi'], ['再来！', 'nữa nào']];
  f.s('Bấy nhiêu câu là gần hết *tiếng quát* trong một cảnh đánh nhau.'); R.slice(0, 4).forEach(([z, v], i) => { const x = 58 + i * 108; f.B(x - 48, 8, 96, 46, 'x', { w: 2 }).L(x - 20, 54, x - 28, 66, 'x').L(x - 28, 66, x - 6, 54, 'x').T(x, 42, z, 'd', { ...M, s: 28 }).T(x, 84, v, 'x', { ...M, s: 19 }); });
  f.s('Mở một cảnh phim, tắt phụ đề *ba phút*, bắt cho được một câu.'); R.slice(4).forEach(([z, v], i) => { const x = 58 + i * 108; f.B(x - 48, 102, 96, 46, 'x', { w: 2 }).L(x - 20, 148, x - 28, 160, 'x').L(x - 28, 160, x - 6, 148, 'x').T(x, 136, z, 'd', { ...M, s: 28 }).T(x, 178, v, 'x', { ...M, s: 19 }); });
}, { h: 188 });
H('g27', 'Ba chữ gần đủ một bộ tiểu thuyết.', f => {
  f.s('*仙*: người lên núi.').T(76, 50, '仙', 'x', { ...M, s: 52 }).Z([[16, 146], [62, 84], [84, 108], [104, 90], [138, 146]], 'x').I('nguoi', 62, 71, .5, 'd').T(76, 172, 'tiên', 'x', { ...M, s: 23 });
  f.s('*逆*: người lộn ngược mà vẫn bước tới.').T(220, 50, '逆', 'x', { ...M, s: 52 }).L(178, 78, 262, 78, 'c').O(220, 134, 8, 8, 'd').L(220, 126, 220, 104, 'd').P([[208, 82], [213, 94], [220, 104]], 'd').P([[220, 104], [227, 94], [232, 82]], 'd').P([[204, 126], [220, 116], [236, 126]], 'd').T(220, 172, 'nghịch', 'x', { ...M, s: 23 });
  f.s('*道*: con đường mà cái đầu đã chọn.').T(364, 50, '道', 'x', { ...M, s: 52 }).P([[330, 148], [346, 126], [378, 118], [362, 98], [372, 84]], 'x', { w: 2.4 }).P([[366, 148], [376, 132], [404, 120], [384, 100], [384, 84]], 'x', { w: 2.4 }).I('dau', 332, 100, .75, 'd').T(364, 172, 'đạo', 'x', { ...M, s: 23 });
}, { h: 182 });
H('g28', 'Khóc có giọt nước, cười có cây tre.', f => {
  f.s('*哭*: hai con mắt, một giọt rơi ra.').C('哭', 12, 18, 104, ['d', 'x'], '0000001111').O(164, 70, 38, 38, 'x').P([[142, 62], [150, 58], [158, 63]], 'x').P([[170, 63], [178, 58], [186, 62]], 'x').P([[150, 92], [164, 84], [178, 92]], 'x').P([[148, 68], [143, 80], [148, 86], [153, 80], [148, 68]], 'd', { w: 1.8 });
  f.s('*笑*: trên có tre, cong như mắt tít lại.').C('笑', 232, 18, 104, ['d', 'x'], '0000001111').O(390, 70, 38, 38, 'x').P([[366, 66], [374, 57], [382, 65]], 'd', { w: 3 }).P([[398, 65], [406, 57], [414, 66]], 'd', { w: 3 }).P([[370, 80], [390, 96], [410, 80]], 'x', { w: 2.6 });
  f.s('Chương này ngắn. Có những hôm *không cần học nhiều*.');
}, { h: 136 });
H('g29', 'Cách ôn tốt nhất là dạy lại.', f => {
  f.s('*Gấp sổ* lại.').so(64, 72, '', 62, 78, 'x').T(64, 140, 'gấp sổ', 'x', { ...M, s: 23 });
  f.s('*Tự gọi* chữ ra trong đầu.').A(108, 72, 146, 72, 'c').I('dau', 212, 84, 1.25, 'x').I('bong', 256, 30, 1.15, 'd').T(256, 34, '我', 'd', { ...M, s: 20 }).T(212, 140, 'tự gọi ra', 'x', { ...M, s: 23 });
  f.s('*Dạy lại* cho người khác, như bạn vừa làm cho sư phụ.').A(276, 72, 312, 72, 'c').I('nguoi', 346, 82, 1.2, 'x').I('noi', 382, 40, .85, 'd').I('con', 412, 92, .95, 'x').T(376, 140, 'dạy lại', 'x', { ...M, s: 23 });
}, { h: 152 });
H('g30', 'Bạn đang đứng ở bên ngoài.', f => {
  f.s('Ngày đầu: bóng tối, một câu hỏi, *không hiểu gì*.').B(14, 16, 118, 120, 'x').K(16, 18, 114, 116, 'c', { g: 8 }).I('nguoi', 74, 88, 1.2, 'x').T(74, 160, '无声', 'x', { ...M, s: 28 });
  f.s('Ba mươi chương, *một cánh cổng*.').A(142, 78, 178, 78, 'd').I('cuamo', 212, 78, 1.7, 'd').T(212, 160, '之', 'x', { ...M, s: 28 });
  f.s('Hôm nay bạn ở *bên ngoài*. Mở lại chương 1, tắt phụ đề, chỉ nghe thôi.').A(248, 78, 284, 78, 'd').I('nguoi', 366, 96, 1.2, 'x').I('noi', 318, 46, .8, 'x').I('noi', 410, 40, .8, 'd').I('noi', 416, 98, .6, 'x').T(366, 160, '外', 'x', { ...M, s: 28 });
}, { h: 170 });
}
