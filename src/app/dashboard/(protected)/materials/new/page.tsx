import { Suspense } from "react";
import { DashboardPageSkeleton } from "@/features/dashboard/components/dashboard-page-skeleton";
import { requirePagePermission } from "@/features/auth/server/access";
import { PERMISSION } from "@/lib/auth/authorization";
import { MaterialEditor } from "@/features/materials/components/material-editor";

async function NewContent() {
  await requirePagePermission(PERMISSION.MATERIALS_MANAGE);
  return <MaterialEditor />;
}

export default function NewMaterialPage() {
  return <Suspense fallback={<DashboardPageSkeleton variant="form" />}><NewContent /></Suspense>;
}
