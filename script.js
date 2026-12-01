import { auth, db } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";

import {
  doc,
  getDoc
} from "firebase/firestore";

const loginForm = document.getElementById("loginForm");
const pesan = document.getElementById("pesan");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  pesan.textContent = "Sedang memeriksa akun...";

  try {
    const hasil = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    const uid = hasil.user.uid;
    const profil = await getDoc(doc(db, "users", uid));

    if (!profil.exists()) {
      await signOut(auth);
      pesan.textContent = "Profil pengguna tidak ditemukan.";
      return;
    }

    const data = profil.data();

    // Membaca field huruf kecil maupun huruf besar
    const nama = data.nama || data.Nama;
    const role = data.role || data.Role;

    if (role && (role.trim().toLowerCase() === "admin" ||
                 role.trim().toLowerCase() === "user")) {
      pesan.textContent = "Login berhasil!";
      window.location.href = "dashboard.html";
    } else {
      await signOut(auth);
      pesan.textContent = "Hak akses akun tidak valid.";
    }

  } catch (error) {
    console.error("Login error:", error);
    pesan.textContent = "Login gagal. Periksa email dan password.";
  }
});