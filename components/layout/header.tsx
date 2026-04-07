import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/logout-button";
import { ThemeSwitcher } from "@/components/theme-switcher";

export async function Header({ title }: { title: string }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-card/80 backdrop-blur-sm px-6 md:px-8">
      <div className="flex items-center gap-4">
        <div className="w-8 md:hidden" /> {/* Spacer for mobile menu button */}
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        {user && (
          <span className="hidden text-sm text-muted-foreground sm:inline-block">
            {user.email}
          </span>
        )}
        <ThemeSwitcher />
        <LogoutButton />
      </div>
    </header>
  );
}
