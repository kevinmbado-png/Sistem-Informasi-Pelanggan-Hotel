import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import {
  doc,
  getDoc
} from "firebase/firestore";

const nama = document.getElementById("namaPengguna");
const email = document.getElementById("emailPengguna");
const role = document.getElementById("rolePengguna");
const tombolPelanggan = document.getElementById("tombolPelanggan");
const tombolKeluar = document.getElementById("tombolKeluar");
const keterangan = document.getElementById("keterangan");

let roleAktif = null;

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

    if (data.role !== "admin" && data.role !== "user") {
      await signOut(auth);
      window.location.href = "index.html";
      return;
    }

    roleAktif = data.role;

    nama.textContent = data.nama || "-";
    email.textContent = user.email || "-";
    role.textContent = data.role.toUpperCase();

    if (roleAktif === "admin") {
      keterangan.textContent =
        "Admin dapat menambah, melihat, mengedit, dan menghapus data pelanggan.";
    } else {
      keterangan.textContent =
        "Pengguna hanya dapat melihat data pelanggan.";
    }

  } catch (error) {
    console.error(error);
    keterangan.textContent = "Gagal memuat profil: " + error.message;
  }
});

tombolPelanggan.addEventListener("click", () => {
  if (roleAktif) {
    window.location.href = "pelanggan.html";
  }
});

tombolKeluar.addEventListener("click", async () => {
  try {
    await signOut(auth);
    window.location.href = "index.html";
  } catch (error) {
    alert("Gagal keluar: " + error.message);
  }
});