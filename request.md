# Instruksi Pembuatan Fitur Sistem Pakar "Virtual CFO" pada Aplikasi POS (Next.js)

## Konteks Proyek
Saya sedang mengembangkan aplikasi Point of Sale (POS) berbasis **Next.js**. Sebelumnya, fitur pencatatan transaksi harian (Sistem Pakar SAK EMKM) sudah selesai dibuat.

Sekarang, saya ingin membangun **Fase 2: Sistem Pakar Analitikal (Virtual CFO)**. Fitur ini merupakan *dashboard* evaluasi yang diakses oleh Manajer/Pemilik Toko di akhir minggu atau akhir bulan. Sistem pakar ini menggunakan metode **Hybrid Forward Chaining**, yaitu menggabungkan **Fakta Kuantitatif** (ditarik otomatis dari Database POS) dengan **Fakta Kualitatif** (diinput oleh manajer melalui kuesioner).

## Tujuan Fitur
Membangun antarmuka (*Front-End*) berupa Dashboard Evaluasi yang menampilkan data keuangan saat ini, meminta manajer menjawab 2 pertanyaan kondisi lapangan, lalu memprosesnya di *Back-End* (Rule Engine) untuk mengeluarkan **Diagnosis Status Kesehatan Bisnis** dan **Saran Strategis**.

---

## 1. Spesifikasi Front-End (Dashboard & Form Interaktif)

Buatkan komponen `VirtualCFODashboard.tsx` menggunakan React/Next.js (Tailwind CSS/shadcn). Halaman ini terbagi menjadi 3 bagian utama (atas ke bawah):

### Bagian A: Ringkasan Data Sistem (Auto-Pull Facts)
Tampilkan *Cards* informasi keuangan (untuk sementara, buatkan *state dummy* atau *props* yang seolah-olah ditarik dari *database*):
1. **Total Saldo Kas:** Rp [Input/Tarik Data]
2. **Total Hutang Jatuh Tempo:** Rp [Input/Tarik Data]
3. **Trend Laba:** [Pilih: Naik / Turun]

### Bagian B: Kuesioner Manajer (Qualitative Facts)
Tampilkan form pertanyaan pilihan ganda (*Radio Button*):
1. **Bagaimana kondisi perputaran stok di gudang saat ini?**
   - [ ] Banyak stok menumpuk / lambat terjual (*Slow Moving*)
   - [ ] Perputaran cepat / barang cepat habis (*Fast Moving*)
2. **Apakah Anda memiliki rencana pembelian aset mahal atau ekspansi bulan depan?**
   - [ ] Ya, ada rencana ekspansi
   - [ ] Tidak ada rencana

### Bagian C: Panel Hasil Diagnosis (Result Output)
Sediakan tombol "Analisis Bisnis Saya". Jika ditekan, panggil API/Fungsi *Rule Engine*. Tampilkan hasilnya dalam *Card* khusus yang mencolok, memuat:
- **Status Diagnosis:** (Contoh: 🚨 KRITIS, ⚠️ WASPADA, ✅ SEHAT & STABIL)
- **Rekomendasi Strategis:** (Teks paragraf saran dari CFO)

---

## 2. Spesifikasi Back-End (Forward Chaining Rule Engine)

Buatkan fungsi *handler* atau **API Route** (misal `POST /api/cfo/analyze`) yang menerima *payload* dari Front-End (Kas, Hutang, Trend Laba, Kondisi Stok, Rencana Ekspansi).

Sebagai acuan logika *If-Else*, WAJIB ikuti cetak biru (*blueprint*) Forward Chaining berikut:

### Kumpulan Fakta (Facts Mapping)
- **F1:** Kas < Hutang
- **F2:** Kas >= Hutang
- **F3:** Trend Laba Turun
- **F4:** Trend Laba Naik
- **F5:** Stok Menumpuk (*Slow Moving*)
- **F6:** Stok Cepat Habis (*Fast Moving*)
- **F7:** Ada Rencana Ekspansi
- **F8:** Tidak Ada Rencana Ekspansi

### Rule Engine (Implementasikan Logika Ini)

**Diagnosis Likuiditas & Stok:**
- `IF F1 AND F5` ➔ Status: **KRITIS - Risiko Gagal Bayar**. Saran: "Buat Promo Cuci Gudang & Tunda Pembelian Aset."
- `IF F2 AND F5` ➔ Status: **WASPADA - Modal Terjebak**. Saran: "Hentikan Restock Barang & Evaluasi Strategi Marketing."
- `IF F2 AND F6 AND F8` ➔ Status: **SEHAT & STABIL**. Saran: "Pertahankan Arus Kas & Alokasikan ke Dana Darurat."
- `IF F2 AND F6 AND F7` ➔ Status: **SIAP EKSPANSI**. Saran: "Keuangan Mendukung. Aman Ajukan Kredit KUR / Beli Aset."

**Diagnosis Profitabilitas (Bisa digabungkan atau menjadi output sekunder):**
- `IF F1 AND F3` ➔ Status Tambahan: **INEFISIENSI**. Saran Tambahan: "Audit Pengeluaran Kasir & Tekan Beban Habis Pakai."
- `IF F2 AND F4` ➔ Status Tambahan: **PROFIT OPTIMAL**. Saran Tambahan: "Pertahankan Efisiensi & Fokus Tingkatkan Skala Penjualan."

### Diagram Referensi (Mermaid)
Berikut adalah visualisasi arsitekturnya untuk referensi logika Anda:

```mermaid
graph LR
    Start([Menu Virtual CFO]) --> L1{Sumber Fakta}
    L1 -->|Auto-Pull Database SAK| Auto
    L1 -->|Form Input Manajer| Manual

    subgraph "Pengumpulan Fakta (Facts)"
        Auto --> F1[Saldo Kas < Hutang]
        Auto --> F2[Saldo Kas >= Hutang]
        Auto --> F3[Trend Laba Turun]
        Auto --> F4[Trend Laba Naik]

        Manual --> F5[Stok Menumpuk / Slow]
        Manual --> F6[Stok Cepat Habis / Fast]
        Manual --> F7[Ada Rencana Ekspansi]
        Manual --> F8[Tidak Ada Ekspansi]
    end

    subgraph "Forward Chaining: Diagnosis Likuiditas & Stok"
        F1 & F5 --> OP1{AND}
        OP1 --> R_Kritis[Status: KRITIS]
        F2 & F5 --> OP2{AND}
        OP2 --> R_Waspada[Status: WASPADA]
        F2 & F6 & F8 --> OP3{AND}
        OP3 --> R_Stabil[Status: SEHAT & STABIL]
        F2 & F6 & F7 --> OP4{AND}
        OP4 --> R_Ekspansi[Status: SIAP EKSPANSI]
    end

    subgraph "Forward Chaining: Diagnosis Profitabilitas"
        F3 & F1 --> OP5{AND}
        OP5 --> R_Inefisien[Status: INEFISIENSI]
        F4 & F2 --> OP6{AND}
        OP6 --> R_Optimal[Status: PROFIT OPTIMAL]
    end
3. Request Task untuk AI:
Tolong buatkan kode untuk komponen Front-End (React/Next.js) yang mengimplementasikan Dashboard Virtual CFO sesuai spesifikasi di atas.

Tolong buatkan fungsi Back-End (API/Service) yang memuat logika validasi bersarang (nested if-else atau rule engine logic) berdasarkan himpunan fakta (F1-F8) dari diagram Mermaid di atas, yang mengembalikan objek JSON berisi status dan recommendation.