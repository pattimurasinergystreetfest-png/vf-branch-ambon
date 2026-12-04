# Dashboard VF Branch Ambon

Dashboard Inject & Redeem PV (voucher fisik) Branch Ambon, Region PUMA.
Website statis untuk Vercel: `index.html` (tampilan) + `data.js` (data).

## Cara update data

**Lewat Claude:** kirim file Excel monitoring terbaru di chat dan minta update dashboard. Claude memperbarui `data.js` di repo ini, lalu Vercel otomatis deploy ulang.

**Manual (tanpa Claude):**
1. Buka file **ADMIN - Update Dashboard VF Branch Ambon.html** di komputer admin (jangan diupload ke repo).
2. Klik **⬆ Update data**, lalu tarik file Excel monitoring terbaru.
3. Klik **Unduh index.html (untuk GitHub/website)**.
4. Di repo ini: **Add file → Upload files**, upload `index.html` tersebut (menggantikan yang lama), lalu **Commit changes**.
   File itu sudah berisi datanya sendiri, jadi `data.js` tidak dipakai lagi sampai `index.html` versi repo dipulihkan.

Vercel mendeploy ulang otomatis setiap ada commit, biasanya 1–2 menit.

## Catatan

- Jangan upload file ADMIN atau file Excel ke repo ini.
- Halaman diberi tag `noindex` agar tidak muncul di pencarian Google, tapi siapa pun yang punya link tetap bisa membukanya.
