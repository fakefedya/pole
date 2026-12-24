import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DashboardPageSkeleton } from "@/features/dashboard/components/dashboard-page-skeleton";
import { requirePagePermission } from "@/features/auth/server/access";
import { PERMISSION } from "@/lib/auth/authorization";
import { getAdminMaterial } from "@/features/materials/server/queries";
import { MaterialEditor } from "@/features/materials/components/material-editor";

async function EditContent({ params }: { params: Promise<{ slug: string }> }) {
  await requirePagePermission(PERMISSION.MATERIALS_MANAGE);
  const material = await getAdminMaterial((await params).slug);
  if (!material) notFound();
  return <MaterialEditor key={`${material.slug}:${material.revision}`} material={material} />;
}

export default function EditMaterialPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<DashboardPageSkeleton variant="form" />}><EditContent params={params} /></Suspense>;
}
