"use client";

import Link from "next/link";
import Image from "next/image";
import { FileText, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DashboardDataTable, type DashboardColumn } from "@/features/dashboard/components/dashboard-data-table";
import { dashboardMaterialEditPath } from "../lib/material-config";
import { materialPriceLabel, formatMaterialPrice } from "../lib/material-price";
import { materialOutlineClass } from "./material-dashboard-styles";
import type { AdminMaterialRow } from "../server/queries";

const columns: DashboardColumn<AdminMaterialRow>[] = [
  {
    id: "title", header: "Материал", sortValue: (row) => row.title,
    cell: (row) => (
      <div className="flex min-w-52 items-center gap-3">
        <div className="relative flex size-13 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-dashboard-border bg-dashboard-input">
          {row.coverUrl ? <Image src={row.coverUrl} alt="" fill sizes="52px" className="object-cover" /> : <FileText className="size-5 text-muted-foreground" />}
        </div>
        <div className="min-w-0">
          <p className="font-medium text-brand-milk">{row.title}</p>
          <p className="text-muted-foreground text-xs">{row.type}</p>
        </div>
      </div>
    ),
  },
  {
    id: "status", header: "Статус", sortValue: (row) => Number(row.isPublished),
    cell: (row) => <Badge variant="table" className={cn(row.isPublished ? "bg-green-950 text-green-400" : "bg-dashboard-input text-muted-foreground")}>
      {row.isPublished ? "Опубликован" : "Скрыт"}
    </Badge>,
  },
  { id: "price", header: "Цена", sortValue: (row) => row.priceMinor ?? -1, cell: (row) => <div className="whitespace-nowrap text-brand-milk">{row.priceMinor === null || row.priceMinor === 0 ? (row.priceMinor === 0 ? "Бесплатно" : "Не задана") : formatMaterialPrice(row.priceMinor)}{!row.isAvailable && <p className="text-muted-foreground text-xs">{materialPriceLabel(row)}</p>}</div> },
  {
    id: "document", header: "Файл", sortValue: (row) => Number(Boolean(row.documentFileName)),
    cell: (row) => row.documentFileName ? <span className="text-green-400">{row.priceMinor === 0 ? "Публичный" : "Приватный"}</span> : <span className="text-muted-foreground">Не загружен</span>,
  },
  { id: "images", header: "Превью", sortValue: (row) => row.imageCount, cell: (row) => <span className="text-brand-milk">{row.imageCount}</span> },
  { id: "order", header: "Порядок", sortValue: (row) => row.sortOrder, cell: (row) => <span className="text-brand-milk">{row.sortOrder}</span> },
  { id: "updated", header: "Изменён", sortValue: (row) => Date.parse(row.updatedAt), cell: (row) => <span className="whitespace-nowrap text-muted-foreground">{new Date(row.updatedAt).toLocaleDateString("ru-RU")}</span> },
  {
    id: "actions", header: "", className: "text-right",
    cell: (row) => <Link href={dashboardMaterialEditPath(row.slug)} className={cn(buttonVariants({ size: "sm", variant: "outline" }), materialOutlineClass)}>
      <Pencil className="size-4" /> Изменить
    </Link>,
  },
];

const searchText = (row: AdminMaterialRow) => [row.title, row.slug, row.type, row.documentFileName].join(" ");

export function MaterialsDataTable({ materials }: { materials: AdminMaterialRow[] }) {
  return <DashboardDataTable rows={materials} columns={columns} searchText={searchText} searchPlaceholder="Название, адрес или формат…" emptyMessage="Материалы не найдены" />;
}
