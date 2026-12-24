import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DashboardPageHeader } from "@/features/dashboard/components/dashboard-page-header";
import { DashboardPageSkeleton } from "@/features/dashboard/components/dashboard-page-skeleton";
import { requirePagePermission } from "@/features/auth/server/access";
import { PERMISSION } from "@/lib/auth/authorization";
import { listAdminMaterials } from "@/features/materials/server/queries";
import { materialOutlineClass } from "@/features/materials/components/material-dashboard-styles";
import { MaterialsDataTable } from "@/features/materials/components/materials-data-table";

async function MaterialsContent() {
  await requirePagePermission(PERMISSION.MATERIALS_MANAGE);
  const materials = await listAdminMaterials();
  return (
    <main className="mx-auto w-full space-y-7">
      <DashboardPageHeader title="Материалы" description="Управление каталогом цифровых материалов" action={
        <Link href="/dashboard/materials/new" className={cn(buttonVariants({ variant: "outline" }), materialOutlineClass, "h-9 px-4")}>
          <Plus className="size-4" /> Создать материал
        </Link>
      } />
      <MaterialsDataTable materials={materials} />
    </main>
  );
}

export default function DashboardMaterialsPage() {
  return <Suspense fallback={<DashboardPageSkeleton variant="table" />}><MaterialsContent /></Suspense>;
}
