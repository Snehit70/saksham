import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-background font-[family-name:var(--font-space-mono)]">
      <AdminSidebar />
      <main className="flex-1 ml-64 overflow-auto p-8">
        {children}
      </main>
    </div>
  );
}
