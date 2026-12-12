import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut }
  from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, addDoc, collection, query, where, onSnapshot, updateDoc, deleteDoc, writeBatch, increment }
  from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyC1dfcBqQchQFVz_rn2v4hYROrpMB2XOl0",
  authDomain: "perpusku-5d493.firebaseapp.com",
  projectId: "perpusku-5d493",
  storageBucket: "perpusku-5d493.firebasestorage.app",
  messagingSenderId: "578025819044",
  appId: "1:578025819044:web:6cfbe71a47f8cb21ce8f31"
});
const auth = getAuth(app);
const db = getFirestore(app);

const $ = id => document.getElementById(id);
const esc = s => String(s || "-").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sekarang = () => new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
const tglStr = t => t ? new Date(t).toLocaleDateString("id-ID", { dateStyle: "medium" }) : "-";
const rupiah = n => "Rp " + Number(n || 0).toLocaleString("id-ID");
const HARI = 864e5;

let user = null, tab = "", modeDaftar = false, sedangDaftar = false;
let BUKU = [], PINJAM = [], USERS = [], unsub = [];
let SET = { nama: "Perpustakaan Digital", logo: "📚", warna: "#5aa9e6", hari: 7, denda: 1000 };
let F = { dari: "", sampai: "", kelas: "", status: "" };

// ===== Daftar buku contoh (judul, penulis, stok) =====
const CONTOH = [
  ["Pedagogy of the Oppressed", "Paulo Freire", 2],
  ["Democracy and Education", "John Dewey", 2],
  ["Educational Psychology", "Anita Woolfolk", 3],
  ["Psikologi Pendidikan", "John W. Santrock", 3],
  ["Mindset", "Carol S. Dweck", 3],
  ["Visible Learning", "John Hattie", 2],
  ["Understanding by Design", "Grant Wiggins & Jay McTighe", 2],
  ["Educating for Character", "Thomas Lickona", 2],
  ["Manajemen", "Stephen P. Robbins & Mary Coulter", 4],
  ["Metode Penelitian Kuantitatif, Kualitatif, dan R&D", "Sugiyono", 5],
  ["The Principles of Scientific Management", "Frederick W. Taylor", 2],
  ["The 7 Habits of Highly Effective People", "Stephen R. Covey", 3],
  ["Good to Great", "Jim Collins", 2],
  ["Gurunya Manusia", "Munif Chatib", 3],
  ["Sekolahnya Manusia", "Munif Chatib", 3],
  ["Totto-chan: Gadis Cilik di Jendela", "Tetsuko Kuroyanagi", 3],
  ["Sokola Rimba", "Butet Manurung", 2],
  ["Emile", "Jean-Jacques Rousseau", 1],
  ["Teaching to Transgress", "bell hooks", 2],
  ["Ihya Ulumuddin", "Imam Al-Ghazali", 3],
  ["Riyadhus Shalihin", "Imam An-Nawawi", 4],
  ["Ta'lim al-Muta'allim", "Az-Zarnuji", 3],
  ["Muqaddimah", "Ibn Khaldun", 2],
  ["Pendidikan Islam: Tradisi dan Modernisasi di Tengah Tantangan Milenium III", "Azyumardi Azra", 3],
  ["Laskar Pelangi", "Andrea Hirata", 4],
  ["Sang Pemimpi", "Andrea Hirata", 3],
  ["Bumi Manusia", "Pramoedya Ananta Toer", 3],
  ["Negeri 5 Menara", "Ahmad Fuadi", 4],
  ["Ayat-Ayat Cinta", "Habiburrahman El Shirazy", 3],
  ["Bumi", "Tere Liye", 3],
  ["Laut Bercerita", "Leila S. Chudori", 2],
  ["Dilan 1990", "Pidi Baiq", 3],
  ["Perahu Kertas", "Dee Lestari", 3],
  ["Cantik Itu Luka", "Eka Kurniawan", 2],
  ["Atomic Habits", "James Clear", 4],
  ["Sapiens", "Yuval Noah Harari", 3],
  ["Filosofi Teras", "Henry Manampiring", 4],
  ["How to Win Friends and Influence People", "Dale Carnegie", 3],
  ["Rich Dad Poor Dad", "Robert T. Kiyosaki", 3],
  ["Madilog", "Tan Malaka", 2]
];

// ===== Tampilan umum =====
function toast(t) {
  const e = $("toast"); e.textContent = t; e.classList.add("tampil");
  setTimeout(() => e.classList.remove("tampil"), 2600);
}
function pesanAuth(t, ok) { const p = $("pesanAuth"); p.style.color = ok ? "green" : "red"; p.textContent = t; }
function galat(err) {
  const k = err.code || "";
  if (k === "auth/invalid-credential" || k === "auth/wrong-password" || k === "auth/user-not-found") return "Email atau kata sandi salah.";
  if (k === "auth/email-already-in-use") return "Email ini sudah terdaftar. Silakan masuk.";
  if (k === "auth/weak-password") return "Kata sandi terlalu lemah (minimal 6 karakter).";
  if (k === "auth/operation-not-allowed") return "Login email belum diaktifkan di Firebase.";
  if (k === "auth/network-request-failed") return "Tidak ada koneksi internet.";
  if (k === "permission-denied") return "Akses ditolak. Periksa aturan Firestore.";
  return "Terjadi kesalahan: " + (k || err.message);
}
const badge = s => `<span class="badge ${s}">${s}</span>`;
const tabel = (kepala, baris) => baris.length
  ? `<div class="gulir"><table><thead><tr>${kepala.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${baris.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`
  : `<p class="kosong">Belum ada data.</p>`;
const btnAksi = (a, id, teks, kls = "") => `<button class="btn sm ${kls}" data-aksi="${a}" data-id="${id}">${teks}</button>`;
const siapa = l => `${esc(l.nama)}<br><small>${esc(l.peran)}</small>`;
const logoHtml = l => /^https?:\/\//.test(l) ? `<img src="${esc(l)}" alt="logo">` : esc(l);

// ===== Tema (nama, logo, warna) =====
function terapkanTema() {
  document.documentElement.style.setProperty("--b", SET.warna);
  document.title = SET.nama;
  ["Auth", "Bar"].forEach(k => { $("nama" + k).textContent = SET.nama; $("logo" + k).innerHTML = logoHtml(SET.logo); });
}

// ===== Hitung keterlambatan dan denda =====
function hitung(l) {
  if (!l.jatuhTempo || !["Dipinjam", "Dikembalikan"].includes(l.status)) return { telat: 0, denda: 0 };
  const akhir = l.status === "Dipinjam" ? Date.now() : (l.wKembali || l.jatuhTempo);
  const telat = Math.max(0, Math.ceil((akhir - l.jatuhTempo) / HARI));
  return { telat, denda: telat * SET.denda };
}
const statusHtml = l => badge(l.status) + (l.status === "Dipinjam" && hitung(l).telat ? " " + badge("Terlambat") : "");
const dendaHtml = l => { const h = hitung(l); return h.telat ? `<span class="denda">${rupiah(h.denda)}</span> <small>(${h.telat} hari)</small>` : "-"; };

// ===== Rekap: filter dan unduh =====
const dataRekap = () => PINJAM.filter(l => {
  if (F.dari && l.waktu < new Date(F.dari + "T00:00:00").getTime()) return false;
  if (F.sampai && l.waktu > new Date(F.sampai + "T23:59:59").getTime()) return false;
  if (F.kelas && (l.kelas || "") !== F.kelas) return false;
  if (F.status === "Terlambat") return hitung(l).telat > 0;
  if (F.status && l.status !== F.status) return false;
  return true;
});

function unduh() {
  const q = v => { let s = String(v ?? ""); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const kepala = ["Nama", "Peran", "NIM/NIP", "Kelas", "Jurusan", "Buku", "Diajukan", "Waktu pinjam", "Jatuh tempo", "Waktu kembali", "Status", "Hari terlambat", "Denda (Rp)"];
  const baris = dataRekap().map(l => {
    const h = hitung(l);
    return [q(l.nama), q(l.peran), `="${String(l.nim || "").replace(/"/g, "")}"`, q(l.kelas), q(l.jurusan), q(l.judul),
      q(l.tglAjukan), q(l.tglPinjam), q(tglStr(l.jatuhTempo)), q(l.tglKembali), q(l.status), h.telat, h.denda].join(";");
  });
  const isi = "\uFEFFsep=;\r\n" + [kepala.map(q).join(";"), ...baris].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([isi], { type: "text/csv;charset=utf-8" }));
  a.download = "rekap-peminjaman.csv"; a.click(); URL.revokeObjectURL(a.href);
}

// ===== Halaman per menu =====
const halaman = {
  buku() {
    if (user.peran === "Admin") {
      return `<div class="panel"><h2>Tambah Buku</h2>
        <form id="formBuku" class="baris">
          <div><label>Judul</label><input id="bJudul" required></div>
          <div><label>Penulis</label><input id="bPenulis" required></div>
          <div><label>Stok</label><input id="bStok" type="number" min="1" value="1" required></div>
          <button class="btn" type="submit">Simpan buku</button>
        </form>
        <p style="margin-top:12px">${btnAksi("contoh", "x", "Tambah 40 buku contoh")}</p></div>
        <div class="panel"><h2>Tambah Banyak Buku Sekaligus</h2>
          <form id="formMassal">
            <label>Satu buku per baris, format: Judul | Penulis | Stok</label>
            <textarea id="mTeks" rows="6" placeholder="Laskar Pelangi | Andrea Hirata | 3" required></textarea>
            <button class="btn" type="submit">Tambahkan semua</button>
          </form>
          <p class="catatan">Judul yang sudah ada di daftar akan dilewati. Stok kosong dianggap 1.</p></div>
        <div class="panel"><h2>Data Buku (${BUKU.length})</h2>
          <input id="cari" placeholder="Cari judul atau penulis..." style="margin-bottom:12px">
          ${tabel(["Judul", "Penulis", "Stok", "Aksi"],
                      BUKU.map(b => [esc(b.judul), esc(b.penulis), `<b>${b.stok}</b>`,
            `<span class="tambah"><input class="inStok" type="number" min="1" value="1" data-id="${b.id}" aria-label="Jumlah stok yang ditambah">${btnAksi("tambahStok", b.id, "+ Tambah", "hijau")}${btnAksi("hapusBuku", b.id, "Hapus", "merah")}</span>`]))}</div>`;
    }
    return `<div class="panel"><h2>Daftar Buku</h2>
      <input id="cari" placeholder="Cari judul atau penulis..." style="margin-bottom:12px">
      ${tabel(["Judul", "Penulis", "Stok", "Aksi"],
        BUKU.map(b => [esc(b.judul), esc(b.penulis), b.stok, b.stok > 0 ? btnAksi("pinjam", b.id, "Ajukan pinjam") : "Habis"]))}
      <p class="catatan">Batas peminjaman ${SET.hari} hari. Denda keterlambatan ${rupiah(SET.denda)} per hari.</p></div>`;
  },
  riwayat() {
    const d = PINJAM.filter(l => l.uid === user.uid).reverse();
    return `<div class="panel"><h2>Riwayat Peminjaman Saya</h2>${tabel(["Buku", "Diajukan", "Dipinjam", "Jatuh tempo", "Dikembalikan", "Denda", "Status"],
      d.map(l => [esc(l.judul), l.tglAjukan, l.tglPinjam || "-", tglStr(l.jatuhTempo), l.tglKembali || "-", dendaHtml(l), statusHtml(l)]))}</div>`;
  },
  pengajuan() {
    const d = PINJAM.filter(l => l.status === "Menunggu");
    return `<div class="panel"><h2>Pengajuan Peminjaman</h2>${tabel(["Peminjam", "NIM/NIP", "Kelas", "Buku", "Diajukan", "Aksi"],
      d.map(l => [siapa(l), esc(l.nim), esc(l.kelas), esc(l.judul), l.tglAjukan,
        btnAksi("setuju", l.id, "Setujui", "hijau") + btnAksi("tolak", l.id, "Tolak", "merah")]))}</div>`;
  },
  dipinjam() {
    const d = PINJAM.filter(l => l.status === "Dipinjam");
    return `<div class="panel"><h2>Buku Sedang Dipinjam</h2>${tabel(["Peminjam", "NIM/NIP", "Buku", "Waktu pinjam", "Jatuh tempo", "Denda berjalan", "Status", "Aksi"],
      d.map(l => [siapa(l), esc(l.nim), esc(l.judul), l.tglPinjam, tglStr(l.jatuhTempo), dendaHtml(l), statusHtml(l),
        btnAksi("kembali", l.id, "Tandai dikembalikan", "hijau")]))}</div>`;
  },
  rekap() {
    const L = dataRekap(), n = s => L.filter(l => l.status === s).length;
    const total = L.reduce((a, l) => a + hitung(l).denda, 0);
    const kelas = [...new Set(PINJAM.map(l => l.kelas).filter(Boolean))].sort();
    const opt = (v, t, sel) => `<option value="${esc(v)}" ${sel ? "selected" : ""}>${esc(t)}</option>`;
    return `<div class="stat">
        <div><b>${L.length}</b>Total pengajuan</div><div><b>${n("Menunggu")}</b>Menunggu</div>
        <div><b>${n("Dipinjam")}</b>Dipinjam</div><div><b>${n("Dikembalikan")}</b>Dikembalikan</div>
        <div><b>${rupiah(total)}</b>Total denda</div></div>
      <div class="panel"><h2>Rekap Laporan Keluar Masuk Buku</h2>
        <div class="filter noprint">
          <div><label>Dari tanggal</label><input type="date" id="fDari" value="${F.dari}"></div>
          <div><label>Sampai tanggal</label><input type="date" id="fSampai" value="${F.sampai}"></div>
          <div><label>Kelas</label><select id="fKelas"><option value="">Semua kelas</option>${kelas.map(k => opt(k, k, k === F.kelas)).join("")}</select></div>
          <div><label>Status</label><select id="fStatus"><option value="">Semua status</option>${["Menunggu", "Dipinjam", "Dikembalikan", "Ditolak", "Terlambat"].map(s => opt(s, s, s === F.status)).join("")}</select></div>
        </div>
        <p class="noprint" style="margin-bottom:10px">
          <button id="btnCetak" class="btn sm">Cetak / simpan PDF</button>
          <button id="btnUnduh" class="btn sm hijau">Unduh Excel</button>
          <button id="btnReset" class="btn sm abu">Reset filter</button></p>
        ${tabel(["Peminjam", "NIM/NIP", "Kelas", "Jurusan", "Buku", "Waktu pinjam", "Jatuh tempo", "Waktu kembali", "Denda", "Status"],
          L.slice().reverse().map(l => [siapa(l), esc(l.nim), esc(l.kelas), esc(l.jurusan), esc(l.judul), l.tglPinjam || "-", tglStr(l.jatuhTempo), l.tglKembali || "-", dendaHtml(l), statusHtml(l)]))}</div>`;
  },
  pengguna() {
    return `<div class="panel"><h2>Daftar Pengguna</h2>${tabel(["Nama", "NIM/NIP", "Kelas", "Email", "Peran"],
      USERS.map(u => [esc(u.nama), esc(u.nim), esc(u.kelas), esc(u.email),
        `<select class="ubahPeran" data-uid="${u.id}">${["Mahasiswa", "Dosen", "Admin"].map(p => `<option ${p === u.peran ? "selected" : ""}>${p}</option>`).join("")}</select>`]))}
      <p class="catatan">Mengubah peran langsung berlaku. Peran akunmu sendiri tidak bisa diubah dari sini.</p></div>`;
  },
  pengaturan() {
    return `<div class="panel"><h2>Pengaturan Aplikasi</h2>
      <form id="formSet" class="baris">
        <div><label>Nama aplikasi</label><input id="sNama" value="${esc(SET.nama)}" required></div>
        <div><label>Logo (emoji atau link gambar)</label><input id="sLogo" value="${esc(SET.logo)}"></div>
        <div><label>Warna utama</label><input id="sWarna" type="color" value="${esc(SET.warna)}"></div>
        <div><label>Batas pinjam (hari)</label><input id="sHari" type="number" min="0" value="${SET.hari}" required></div>
        <div><label>Denda per hari (Rp)</label><input id="sDenda" type="number" min="0" step="100" value="${SET.denda}" required></div>
        <button class="btn" type="submit">Simpan pengaturan</button>
      </form>
      <p class="catatan">Perubahan nama, logo, dan warna langsung terlihat di semua HP. Batas hari hanya berlaku untuk peminjaman yang disetujui setelah ini. Denda dihitung ulang dengan angka terbaru.</p></div>`;
  }
};

function render() {
  if (!user) return;
  const m = user.peran === "Admin"
    ? [["pengajuan", "Pengajuan"], ["dipinjam", "Dipinjam"], ["buku", "Data Buku"], ["rekap", "Rekap Laporan"], ["pengguna", "Pengguna"], ["pengaturan", "Pengaturan"]]
    : [["buku", "Daftar Buku"], ["riwayat", "Riwayat Saya"]];
  $("menu").innerHTML = m.map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? "aktif" : ""}">${n}</button>`).join("");
  $("isi").innerHTML = halaman[tab]();
}
// Jangan render ulang saat pengguna sedang mengetik di kolom isian
const mengetik = () => { const a = document.activeElement; return a && ["INPUT", "TEXTAREA"].includes(a.tagName) && a.closest("#isi"); };

// ===== Masuk / keluar dan sinkron data =====
function tampilkan(app) {
  $("halamanAuth").classList.toggle("hide", app);
  $("halamanApp").classList.toggle("hide", !app);
}

async function muatProfil(fb) {
  const s = await getDoc(doc(db, "users", fb.uid));
  if (!s.exists()) { await signOut(auth); return pesanAuth("Profil akun tidak ditemukan.", false); }
  user = { uid: fb.uid, ...s.data() };
  $("infoUser").textContent = user.nama + " • " + user.peran;
  tab = user.peran === "Admin" ? "pengajuan" : "buku";
  tampilkan(true);

  unsub.push(onSnapshot(collection(db, "books"), snap => {
    BUKU = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.judul.localeCompare(b.judul));
    if (!mengetik()) render();
  }));
  const q = user.peran === "Admin" ? collection(db, "loans") : query(collection(db, "loans"), where("uid", "==", user.uid));
  unsub.push(onSnapshot(q, snap => {
    PINJAM = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.waktu - b.waktu);
    if (!mengetik()) render();
  }));
  if (user.peran === "Admin") {
    unsub.push(onSnapshot(collection(db, "users"), snap => {
      USERS = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.nama || "").localeCompare(b.nama || ""));
      if (!mengetik() && !document.activeElement.classList.contains("ubahPeran")) render();
    }));
  }
  render();
}

onAuthStateChanged(auth, async fb => {
  unsub.forEach(f => f()); unsub = [];
  if (sedangDaftar) return;
  if (!fb) { user = null; BUKU = []; PINJAM = []; USERS = []; return tampilkan(false); }
  try { await muatProfil(fb); } catch (err) { pesanAuth(galat(err), false); }
});

// ===== Tambah banyak buku =====
async function tambahBanyak(daftar) {
  const ada = new Set(BUKU.map(b => b.judul.toLowerCase()));
  const baru = daftar.filter(([j]) => j && !ada.has(j.toLowerCase()));
  if (!baru.length) return toast("Semua buku itu sudah ada di daftar.");
  for (let i = 0; i < baru.length; i += 400) {
    const w = writeBatch(db);
    baru.slice(i, i + 400).forEach(([judul, penulis, stok]) => w.set(doc(collection(db, "books")), { judul, penulis, stok }));
    await w.commit();
  }
  toast(baru.length + " buku ditambahkan.");
}

// ===== Aksi peminjaman =====
async function aksi(a, id) {
  try {
    const l = PINJAM.find(x => x.id === id), b = BUKU.find(x => x.id === (l ? l.bookId : id));
    if (a === "pinjam") {
      if (PINJAM.some(x => x.bookId === id && ["Menunggu", "Dipinjam"].includes(x.status)))
        return toast("Kamu sudah mengajukan atau meminjam buku ini.");
      await addDoc(collection(db, "loans"), {
        uid: user.uid, email: user.email, nama: user.nama, peran: user.peran, nim: user.nim || "", kelas: user.kelas || "", jurusan: user.jurusan || "",
        bookId: id, judul: b.judul, status: "Menunggu", tglAjukan: sekarang(), tglPinjam: "", tglKembali: "", waktu: Date.now()
      });
      toast("Pengajuan terkirim. Tunggu persetujuan admin.");
    } else if (a === "setuju") {
      if (!b || b.stok < 1) return toast("Stok buku habis.");
      const w = writeBatch(db), skrg = Date.now();
      w.update(doc(db, "loans", id), { status: "Dipinjam", tglPinjam: sekarang(), wPinjam: skrg, jatuhTempo: skrg + SET.hari * HARI });
      w.update(doc(db, "books", b.id), { stok: increment(-1) });
      await w.commit(); toast("Pengajuan disetujui.");
    } else if (a === "tolak") {
      await updateDoc(doc(db, "loans", id), { status: "Ditolak" }); toast("Pengajuan ditolak.");
    } else if (a === "kembali") {
      const w = writeBatch(db);
      w.update(doc(db, "loans", id), { status: "Dikembalikan", tglKembali: sekarang(), wKembali: Date.now() });
      if (b) w.update(doc(db, "books", b.id), { stok: increment(1) });
      await w.commit(); toast("Buku dikembalikan.");
    } else if (a === "hapusBuku") {
      await deleteDoc(doc(db, "books", id)); toast("Buku dihapus.");
       } else if (a === "tambahStok") {
      const n = parseInt(document.querySelector(`.inStok[data-id="${id}"]`)?.value);
      if (!b || !(n >= 1)) return toast("Isi jumlah stok minimal 1.");
      await updateDoc(doc(db, "books", id), { stok: increment(n) });
      toast(`Stok "${b.judul}" bertambah ${n} (jadi ${b.stok + n}).`);
    } else if (a === "contoh") {
      await tambahBanyak(CONTOH);
    }
  } catch (err) { toast(galat(err)); }
}

// ===== Event =====
document.addEventListener("click", e => {
  const t = e.target.closest("button,a"); if (!t) return;
  if (t.dataset.tab) { tab = t.dataset.tab; render(); }
  else if (t.dataset.aksi) aksi(t.dataset.aksi, t.dataset.id);
  else if (t.dataset.target) {
    const i = $(t.dataset.target), tampil = i.type === "password";
    i.type = tampil ? "text" : "password";
    t.textContent = tampil ? "🙈" : "👁️";
    t.setAttribute("aria-label", tampil ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
  }
  else if (t.id === "btnKeluar") signOut(auth);
  else if (t.id === "btnCetak") window.print();
  else if (t.id === "btnUnduh") unduh();
  else if (t.id === "btnReset") { F = { dari: "", sampai: "", kelas: "", status: "" }; render(); }
  else if (t.id === "linkGanti") {
    e.preventDefault(); modeDaftar = !modeDaftar;
    $("formLogin").classList.toggle("hide", modeDaftar);
    $("formDaftar").classList.toggle("hide", !modeDaftar);
    t.textContent = modeDaftar ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar";
    $("subAuth").textContent = modeDaftar ? "Buat akun baru" : "Silakan masuk untuk melanjutkan";
    $("pesanAuth").textContent = "";
  }
});

document.addEventListener("input", e => {
  if (e.target.id !== "cari") return;
  const q = e.target.value.toLowerCase();
  document.querySelectorAll("#isi tbody tr").forEach(r => r.style.display = r.textContent.toLowerCase().includes(q) ? "" : "none");
});

document.addEventListener("change", async e => {
  const k = { fDari: "dari", fSampai: "sampai", fKelas: "kelas", fStatus: "status" }[e.target.id];
  if (k) { F[k] = e.target.value; return render(); }
  if (e.target.classList.contains("ubahPeran")) {
    const uid = e.target.dataset.uid;
    if (uid === user.uid) { toast("Peran akunmu sendiri tidak bisa diubah."); return render(); }
    try { await updateDoc(doc(db, "users", uid), { peran: e.target.value }); toast("Peran diperbarui."); }
    catch (err) { toast(galat(err)); render(); }
  }
});

document.addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target.id, v = id => $(id).value.trim(), form = e.target;
  try {
    if (f === "formLogin") {
      pesanAuth("Memproses...", true);
      await signInWithEmailAndPassword(auth, v("loginEmail").toLowerCase(), $("loginSandi").value);
      form.reset(); pesanAuth("", true);
    } else if (f === "formDaftar") {
      pesanAuth("Memproses...", true);
      sedangDaftar = true;
      const cred = await createUserWithEmailAndPassword(auth, v("dEmail").toLowerCase(), $("dSandi").value);
      await setDoc(doc(db, "users", cred.user.uid), {
        peran: v("dPeran"), nama: v("dNama"), nim: v("dNim"), kelas: v("dKelas"), jurusan: v("dJurusan"), email: cred.user.email
      });
      sedangDaftar = false; form.reset(); pesanAuth("", true);
      await muatProfil(cred.user);
    } else if (f === "formBuku") {
      await addDoc(collection(db, "books"), { judul: v("bJudul"), penulis: v("bPenulis"), stok: +v("bStok") });
      toast("Buku ditambahkan."); form.reset(); $("bStok").value = 1;
    } else if (f === "formMassal") {
      const daftar = $("mTeks").value.split("\n").map(r => r.split("|").map(x => x.trim())).filter(r => r[0])
        .map(r => [r[0], r[1] || "-", Math.max(1, parseInt(r[2]) || 1)]);
      await tambahBanyak(daftar); form.reset();
    } else if (f === "formSet") {
      await setDoc(doc(db, "settings", "app"), {
        nama: v("sNama"), logo: v("sLogo") || "📚", warna: $("sWarna").value, hari: +v("sHari"), denda: +v("sDenda")
      });
      toast("Pengaturan disimpan.");
    }
  } catch (err) {
    sedangDaftar = false;
    ["formBuku", "formSet", "formMassal"].includes(f) ? toast(galat(err)) : pesanAuth(galat(err), false);
  }
});

// Pengaturan tampilan dibaca sejak halaman login (aturan Firestore mengizinkan baca umum)
onSnapshot(doc(db, "settings", "app"), s => {
  if (s.exists()) SET = { ...SET, ...s.data() };
  terapkanTema();
  if (user && !mengetik()) render();
}, () => terapkanTema());