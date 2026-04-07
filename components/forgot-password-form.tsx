"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useState } from "react";

type ForgotPasswordFormProps = React.ComponentPropsWithoutRef<"div">;

export function ForgotPasswordForm({
  className,
  ...props
}: Readonly<ForgotPasswordFormProps>) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword: React.ComponentProps<"form">["onSubmit"] = (
    e,
  ) => {
    e.preventDefault();
    void (async () => {
      const supabase = createClient();
      setIsLoading(true);
      setError(null);

      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${globalThis.location.origin}/auth/update-password`,
        });
        if (error) throw error;
        setSuccess(true);
      } catch (error: unknown) {
        setError(error instanceof Error ? error.message : "Terjadi kesalahan.");
      } finally {
        setIsLoading(false);
      }
    })();
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {success ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Cek Email Anda</CardTitle>
            <CardDescription>
              Tautan reset password sudah dikirim
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Jika email Anda terdaftar, sistem akan mengirimkan tautan untuk
              mengganti password.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Lupa Password</CardTitle>
            <CardDescription>
              Masukkan email akun Anda untuk menerima tautan reset password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleForgotPassword}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="nama@email.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {error && <p className="text-sm text-red-500">{error}</p>}
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Mengirim..." : "Kirim Email Reset"}
                </Button>
              </div>
              <div className="mt-4 text-center text-sm">
                Sudah punya akun?{" "}
                <Link
                  href="/auth/login"
                  className="underline underline-offset-4"
                >
                  Masuk
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
