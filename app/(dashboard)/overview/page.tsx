import { Header } from "@/components/layout/header";
import { PageHeader } from "@/components/layout/page-header";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { connection } from "next/server";

export default async function OverviewPage() {
  await connection();

  return (
    <>
      <Header title="Dashboard Keuangan" />
      <div className="p-6 md:p-8">
        <PageHeader
          title="Kesehatan Keuangan UMKM"
          description="Analisis berbasis Sistem Pakar - SAK EMKM dan OJK"
        />
        <DashboardClient />
      </div>
    </>
  );
}
