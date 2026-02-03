"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { LayoutDashboard, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r-4 border-black bg-background">
      <div className="flex h-20 items-center justify-center border-b-4 border-black px-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-black uppercase tracking-tight">
          SAKSHAM ADMIN
        </h1>
      </div>

      <nav className="flex-1 space-y-4 p-6">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 border-4 border-transparent px-4 py-3 text-sm font-bold transition-all duration-200 font-[family-name:var(--font-space-mono)]",
                isActive
                  ? "border-black bg-black text-white shadow-[4px_4px_0_0_#000000]"
                  : "text-black hover:border-black hover:bg-accent hover:shadow-[4px_4px_0_0_#000000]"
              )}
            >
              <Icon className="h-5 w-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t-4 border-black p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center border-4 border-black bg-white shadow-[2px_2px_0_0_#000]">
            <UserButton appearance={{ elements: { userButtonAvatarBox: "h-full w-full rounded-none" } }} />
          </div>
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-space-mono)] text-xs font-bold uppercase text-muted-foreground">
              Signed in as
            </span>
            <span className="font-[family-name:var(--font-space-mono)] text-sm font-bold">
              Admin
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
