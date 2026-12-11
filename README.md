<p align="center">
  <a href="https://rizkidesu.github.io" rel="noopener">
    <img width="96" height="96" src="./img/logo.png" alt="Logo RizkiDesu">
  </a>
</p>

<h1 align="center">Rizki Putra Utama Endriansyah — Portofolio &amp; CV</h1>

<p align="center">
  Website portofolio pribadi dan Curriculum Vitae (CV) untuk <strong>Odoo ERP &amp; SIMRS Developer</strong>, Fullstack Web, serta IoT.<br>
  Live: <a href="https://rizkidesu.github.io">https://rizkidesu.github.io</a>
</p>

---

## Fitur Utama

- **Desain Modern Dark-Tech**: Mendukung **Light & Dark Mode** dengan preferensi tersimpan di `localStorage`.
- **Konten Dinamis (`data.json`)**: Profil, keahlian, pengalaman kerja, pendidikan, proyek, dan tautan sosial dimuat terpusat dari satu file JSON.
- **Rekam Jejak & Portofolio Interaktif**: Tab Pengalaman/Pendidikan, filter kategori proyek (`Semua`, `Web & Fullstack`, `IoT & AI`, `Game & Desain`), serta modal detail proyek.
- **CV PDF Sinkron (`cv.pdf`)**: Dokumen CV format A4 ATS-friendly yang dapat diunduh langsung dari tombol **Unduh CV** dan selaras dengan isi `data.json`.
- **Responsif**: Tampilan optimal di desktop maupun perangkat mobile.

## Struktur Direktori

```text
rizkidesu.github.io/
├── index.html       # Struktur utama halaman portofolio
├── css/
│   ├── style.css    # Design tokens (Dark/Light) & layout responsif
│   └── font-awesome.css
├── js/
│   └── script.js    # Pengambilan data.json, filter, modal, tab, dan tema
├── data.json        # Sumber data CV & portofolio
├── cv.pdf           # Dokumen CV siap unduh (A4)
├── img/             # Foto profil, logo, dan gambar proyek
└── README.md
```

## Teknologi

- **Frontend**: HTML5, CSS3 (CSS Custom Properties), Vanilla JavaScript
- **Data**: JSON (`data.json`)
- **Ikon & Tipografi**: Font Awesome, Plus Jakarta Sans, Inter, JetBrains Mono
- **Hosting**: GitHub Pages

## Menjalankan Secara Lokal

Karena situs ini mengambil data dari `data.json` menggunakan `fetch`, jalankan melalui local web server (bukan membuka `index.html` langsung via `file://`):

```bash
git clone https://github.com/rizkidesu/rizkidesu.github.io.git
cd rizkidesu.github.io
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000` di browser.

## Memperbarui Konten CV

1. Edit data profil, pengalaman, pendidikan, keahlian, atau proyek di `data.json`.
2. Pastikan format JSON tetap valid (`python3 -m json.tool data.json > /dev/null`).
3. Perbarui `cv.pdf` agar tetap sinkron dengan `data.json`.

## Penulis & Kontak

- **Rizki Putra Utama Endriansyah**
- GitHub: [@RizkiDesu](https://github.com/RizkiDesu)
- LinkedIn: [rizki-desu-018858196](https://www.linkedin.com/in/rizki-desu-018858196)
- Email: `rizkiutama379@gmail.com`
