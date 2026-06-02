import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    // Pastikan user login
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please login first." },
        { status: 401 }
      );
    }

    const userId = user.id;

    // 1. Seed Products
    const products = [
      { user_id: userId, name: "Kopi Arabica 1kg", sku: "KPA-001", category: "Bahan Baku", price: 150000, cost_price: 100000, stock: 50 },
      { user_id: userId, name: "Susu UHT 1L", sku: "SS-001", category: "Bahan Baku", price: 20000, cost_price: 15000, stock: 100 },
      { user_id: userId, name: "Gula Aren Cair", sku: "GA-001", category: "Bahan Baku", price: 35000, cost_price: 25000, stock: 30 },
      { user_id: userId, name: "Mesin Espresso", sku: "M-ESP", category: "Peralatan", price: 15000000, cost_price: 12000000, stock: 1 },
    ];

    await supabase.from("products").insert(products);

    // 2. Seed Journal Entries (untuk CFO Dashboard)
    // Buat data bulan ini dan bulan lalu agar tren laba dapat dihitung
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 15).toISOString().split("T")[0];
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 15).toISOString().split("T")[0];

    const journals = [
      // --- BULAN LALU ---
      {
        user_id: userId,
        direction: "income",
        sub_category: "Penjualan",
        description: "Penjualan Kopi Bulan Lalu",
        amount: 5000000,
        classification_label: "Pendapatan Usaha",
        debit_account: "Kas",
        credit_account: "Pendapatan Usaha",
        journal_date: lastMonth,
      },
      {
        user_id: userId,
        direction: "expense",
        sub_category: "HPP",
        description: "HPP Bulan Lalu",
        amount: 2000000,
        classification_label: "Harga Pokok Penjualan",
        debit_account: "HPP",
        credit_account: "Persediaan",
        journal_date: lastMonth,
      },
      {
        user_id: userId,
        direction: "expense",
        sub_category: "Operasional",
        description: "Beban Listrik Bulan Lalu",
        amount: 1000000,
        classification_label: "Beban Operasional",
        debit_account: "Beban Utilitas",
        credit_account: "Kas",
        journal_date: lastMonth,
      },

      // --- BULAN INI ---
      {
        user_id: userId,
        direction: "income",
        sub_category: "Penjualan",
        description: "Penjualan Kopi Bulan Ini",
        amount: 8000000, // Laba naik dari bulan lalu
        classification_label: "Pendapatan Usaha",
        debit_account: "Kas",
        credit_account: "Pendapatan Usaha",
        journal_date: thisMonth,
      },
      {
        user_id: userId,
        direction: "expense",
        sub_category: "HPP",
        description: "HPP Bulan Ini",
        amount: 3000000,
        classification_label: "Harga Pokok Penjualan",
        debit_account: "HPP",
        credit_account: "Persediaan",
        journal_date: thisMonth,
      },
      {
        user_id: userId,
        direction: "expense",
        sub_category: "Operasional",
        description: "Beban Listrik Bulan Ini",
        amount: 1200000,
        classification_label: "Beban Operasional",
        debit_account: "Beban Utilitas",
        credit_account: "Kas",
        journal_date: thisMonth,
      },
      
      // --- HUTANG BANK ---
      {
        user_id: userId,
        direction: "income",
        sub_category: "Pinjaman",
        description: "Pencairan Pinjaman Bank",
        amount: 10000000,
        classification_label: "Kewajiban Jangka Panjang",
        debit_account: "Kas",
        credit_account: "Hutang Bank",
        journal_date: thisMonth,
      },
      {
        user_id: userId,
        direction: "expense",
        sub_category: "Cicilan",
        description: "Bayar Cicilan Bank",
        amount: 2000000,
        classification_label: "Kewajiban",
        debit_account: "Hutang Bank",
        credit_account: "Kas",
        journal_date: thisMonth,
      }
    ];

    await supabase.from("journal_entries").insert(journals);

    // 3. Tambahkan beberapa transaksi dummy agar tidak kosong
    // Pertama insert transaction, dapatkan ID, lalu insert items
    // Tapi karena kompleksitas RLS dan UUID, kita skip transaksi POS sementara
    // karena CFO Dashboard mengambil data utama dari journal_entries.

    return NextResponse.json({
      success: true,
      message: "Data Dummy (Produk & Jurnal) berhasil dimasukkan ke Supabase!",
    });
  } catch (error: any) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: "Gagal menyisipkan data", details: error.message },
      { status: 500 }
    );
  }
}
