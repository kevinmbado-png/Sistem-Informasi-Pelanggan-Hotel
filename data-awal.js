import { db } from "./firebase.js";
import {
  collection,
  addDoc,
  getDocs
} from "firebase/firestore";

const namaDepan = [
  "Andi", "Budi", "Citra", "Dewi", "Eko",
  "Fajar", "Gita", "Hendra", "Indah", "Joko"
];

const namaBelakang = [
  "Santoso", "Wijaya", "Putri", "Saputra", "Lestari"
];

async function buatDataPelanggan() {
  try {
    const koleksi = collection(db, "pelanggan");
    const dataLama = await getDocs(koleksi);
    const jumlahSekarang = dataLama.size;

    if (jumlahSekarang >= 50) {
      alert("Data pelanggan sudah mencapai 50!");
      return;
    }

    const jumlahTambahan = 50 - jumlahSekarang;

    if (!confirm(
      `Sekarang ada ${jumlahSekarang} data. Tambahkan ${jumlahTambahan} data lagi?`
    )) return;

    for (let i = jumlahSekarang + 1; i <= 50; i++) {
      const nama =
        namaDepan[Math.floor((i - 1) / 5)] + " " +
        namaBelakang[(i - 1) % 5];

      await addDoc(koleksi, {
        nama,
        nik: `DUMMY-${String(i).padStart(4, "0")}`,
        email: `pelanggan${i}@example.com`,
        noHp: `SIMULASI-${String(i).padStart(4, "0")}`,
        tempatLahir: "Kupang",
        tanggalLahir: "2000-01-01",
        alamat: `Alamat Contoh Nomor ${i}, Kupang`,
        pekerjaan: "Wiraswasta"
      });
    }

    alert("Berhasil! Sekarang terdapat 50 data pelanggan.");

  } catch (error) {
    alert("Gagal menambahkan data: " + error.message);
  }
}

buatDataPelanggan();