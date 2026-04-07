import { Header } from "@/components/layout/header";
import { PageHeader } from "@/components/layout/page-header";
import { ProductTable } from "@/components/pos/product-table";
import { getProducts } from "@/app/actions/products";
import { connection } from "next/server";

export default async function ProductsPage() {
  await connection();
  const products = await getProducts();

  return (
    <>
      <Header title="Manajemen Produk" />
      <div className="p-6 md:p-8">
        <PageHeader
          title="Inventaris"
          description="Kelola daftar produk dan stok barang Anda"
        />
        <ProductTable products={products} />
      </div>
    </>
  );
}
