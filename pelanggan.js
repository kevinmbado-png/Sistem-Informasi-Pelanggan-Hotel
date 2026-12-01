import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import {
  collection,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from "firebase/firestore";

// STRUKTUR DATA PERSONAL
class Person {
  constructor(data) {
    this.nama = data.nama || "";
    this.nik = data.nik || "";
    this.email = data.email || "";
    this.noHp = data.noHp || "";
    this.tempatLahir = data.tempatLahir || "";
    this.tanggalLahir = data.tanggalLahir || "";
    this.alamat = data.alamat || "";
    this.pekerjaan = data.pekerjaan || "";
  }
}

// ELEMEN HTML
const daftar = document.getElementById("daftarPelanggan");
const form = document.getElementById("formPelanggan");
const jumlahData = document.getElementById("jumlahData");
const tombolTambah = document.getElementById("tambahPelanggan");
const tombolSimpan = document.getElementById("simpanPelanggan");
const tombolBatal = document.getElementById("batalPelanggan");

let idEdit = null;
let roleAktif = null;

// KOSONGKAN FORM
function kosongkanForm() {
  form.querySelectorAll("input").forEach(input => {
    input.value = "";
  });
}

// AMBIL DATA FORM
function ambilDataForm() {
  return new Person({
    nama: document.getElementById("nama").value.trim(),
    nik: document.getElementById("nik").value.trim(),
    email: document.getElementById("emailPelanggan").value.trim(),
    noHp: document.getElementById("noHp").value.trim(),
    tempatLahir: document.getElementById("tempatLahir").value.trim(),
    tanggalLahir: document.getElementById("tanggalLahir").value,
    alamat: document.getElementById("alamat").value.trim(),
    pekerjaan: document.getElementById("pekerjaan").value.trim()
  });
}

// ATUR TAMPILAN BERDASARKAN ROLE
function aturTampilan() {
  const admin = roleAktif === "admin";

  tombolTambah.hidden = !admin;
  form.hidden = true;
}

// TAMPILKAN DATA PELANGGAN
async function muatData() {
  daftar.innerHTML =
    '<tr><td colspan="5">Memuat data...</td></tr>';

  try {
    const hasil = await getDocs(collection(db, "pelanggan"));

    daftar.innerHTML = "";
    jumlahData.textContent = "Jumlah pelanggan: " + hasil.size;

    if (hasil.empty) {
      daftar.innerHTML =
        '<tr><td colspan="5">Belum ada data pelanggan.</td></tr>';
      return;
    }

    hasil.forEach(dokumen => {
      const p = new Person(dokumen.data());
      const baris = document.createElement("tr");

      [p.nama, p.email, p.noHp, p.alamat].forEach(nilai => {
        const kolom = document.createElement("td");
        kolom.textContent = nilai || "-";
        baris.appendChild(kolom);
      });

      const aksi = document.createElement("td");

      if (roleAktif === "admin") {
        // TOMBOL EDIT
        const tombolEdit = document.createElement("button");
        tombolEdit.textContent = "Edit";

        tombolEdit.addEventListener("click", () => {
          idEdit = dokumen.id;
          form.hidden = false;

          document.getElementById("nama").value = p.nama;
          document.getElementById("nik").value = p.nik;
          document.getElementById("emailPelanggan").value = p.email;
          document.getElementById("noHp").value = p.noHp;
          document.getElementById("tempatLahir").value = p.tempatLahir;
          document.getElementById("tanggalLahir").value = p.tanggalLahir;
          document.getElementById("alamat").value = p.alamat;
          document.getElementById("pekerjaan").value = p.pekerjaan;

          tombolSimpan.textContent = "Update Data";
        });

        // TOMBOL HAPUS
        const tombolHapus = document.createElement("button");
        tombolHapus.textContent = "Hapus";

        tombolHapus.addEventListener("click", async () => {
          if (!confirm("Yakin ingin menghapus pelanggan ini?")) return;

          try {
            await deleteDoc(doc(db, "pelanggan", dokumen.id));
            alert("Data berhasil dihapus!");
            await muatData();
          } catch (error) {
            alert("Gagal menghapus: " + error.message);
          }
        });

        aksi.append(tombolEdit, tombolHapus);
      } else {
        aksi.textContent = "Hanya dapat melihat";
      }

      baris.appendChild(aksi);
      daftar.appendChild(baris);
    });

  } catch (error) {
    console.error("Kesalahan Firebase:", error);

    daftar.innerHTML =
      '<tr><td colspan="5">Gagal memuat data: ' +
      error.message +
      '</td></tr>';

    jumlahData.textContent = "Koneksi database gagal.";
  }
}

// TOMBOL TAMBAH
tombolTambah.addEventListener("click", () => {
  if (roleAktif !== "admin") return;

  idEdit = null;
  kosongkanForm();
  form.hidden = false;
  tombolSimpan.textContent = "Simpan Data";
});

// TOMBOL BATAL
tombolBatal.addEventListener("click", () => {
  form.hidden = true;
  kosongkanForm();
  idEdit = null;
});

// SIMPAN DAN UPDATE DATA
tombolSimpan.addEventListener("click", async () => {
  if (roleAktif !== "admin") {
    alert("Anda tidak memiliki izin mengubah data.");
    return;
  }

  const data = ambilDataForm();

  if (!data.nama || !data.nik || !data.email || !data.noHp) {
    alert("Nama, NIK, email, dan nomor HP wajib diisi!");
    return;
  }

  try {
    if (idEdit) {
      await updateDoc(doc(db, "pelanggan", idEdit), { ...data });
      alert("Data berhasil diperbarui!");
    } else {
      await addDoc(collection(db, "pelanggan"), { ...data });
      alert("Data berhasil ditambahkan!");
    }

    kosongkanForm();
    form.hidden = true;
    idEdit = null;

    await muatData();

  } catch (error) {
    console.error(error);
    alert("Gagal menyimpan data: " + error.message);
  }
});

// PERIKSA LOGIN DAN HAK AKSES
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  try {
    const profil = await getDoc(doc(db, "users", user.uid));

    if (!profil.exists()) {
      await signOut(auth);
      window.location.href = "index.html";
      return;
    }

    const data = profil.data();

    roleAktif = String(
      data.role || data.Role || ""
    ).trim().toLowerCase();

    if (roleAktif !== "admin" && roleAktif !== "user") {
      await signOut(auth);
      window.location.href = "index.html";
      return;
    }

    aturTampilan();
    await muatData();

  } catch (error) {
    console.error(error);
    jumlahData.textContent =
      "Gagal memeriksa akun: " + error.message;
  }
});