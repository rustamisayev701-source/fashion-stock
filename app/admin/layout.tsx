import { AdminAuthGuard } from "@/components/auth/AdminAuthGuard";
import { MainLayout } from "@/components/layout/MainLayout";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminAuthGuard>
      <MainLayout>{children}</MainLayout>
    </AdminAuthGuard>
  );
}
