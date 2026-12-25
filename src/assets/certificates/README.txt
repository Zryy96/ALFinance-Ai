PANDUAN MENGGANTI SERTIFIKAT ANDA:
==================================

1. Siapkan file gambar sertifikat baru Anda (format rekomendasi: .jpg, .png, atau .webp).
2. Simpan atau timpa (overwrite) file 'sertifikat.jpg' yang ada di folder ini dengan file baru Anda.
3. Pastikan nama file barunya tetap 'sertifikat.jpg' agar otomatis tampil di halaman About aplikasi Alfinance.
4. Jika Anda menggunakan format atau nama file lain (misalnya 'my_certificate.png'), Anda cukup mengedit baris import di '/src/components/About.tsx':
   
   Ganti:
   import certificateImg from '../assets/certificates/sertifikat.jpg';
   
   Menjadi:
   import certificateImg from '../assets/certificates/my_certificate.png';
