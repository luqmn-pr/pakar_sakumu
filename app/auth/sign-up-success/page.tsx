import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Pendaftaran Berhasil</CardTitle>
              <CardDescription>
                Cek email Anda untuk konfirmasi akun
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Kami telah mengirimkan tautan verifikasi ke email Anda. Setelah
                verifikasi, silakan masuk untuk mulai menggunakan aplikasi.
              </p>
              <Button asChild className="mt-4 w-full">
                <Link href="/auth/login">Kembali ke Halaman Masuk</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
