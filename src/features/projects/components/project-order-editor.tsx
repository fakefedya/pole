"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { reorderPortfolioAction } from "../server/reorder-actions";

type PortfolioProject = {
  id: string;
  title: string;
  slug: string;
  coverUrl: string | null;
};

export function ProjectOrderEditor({ projects }: { projects: PortfolioProject[] }) {
  const router = useRouter();
  const initialIds = projects.map((project) => project.id);
  const [ids, setIds] = useState(initialIds);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const projectsById = new Map(projects.map((project) => [project.id, project]));
  const dirty = ids.some((id, index) => id !== initialIds[index]);

  const move = (index: number, direction: -1 | 1) => {
    setError(null);
    setIds((previous) => {
      const target = index + direction;
      if (target < 0 || target >= previous.length) return previous;
      const next = [...previous];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const save = () => {
    if (!dirty || pending) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await reorderPortfolioAction(initialIds, ids);
        if (result.error) {
          setError(result.error);
          toast.error(result.error);
          return;
        }
        toast.success("Порядок проектов сохранён.");
        router.refresh();
      } catch {
        const message = "Не удалось сохранить порядок. Обновите список и проверьте результат.";
        setError(message);
        toast.error(message);
      }
    });
  };

  return (
    <div className="space-y-4 border-t border-dashboard-border p-4" aria-busy={pending}>
      <p className="text-sm text-muted-foreground">
        Только опубликованные проекты с обложкой. Первый в списке — первый слайд
        портфолио. Порядок на главной странице не изменится.
      </p>
      {projects.length > 100 && (
        <p className="text-sm text-muted-foreground">
          На сайте сейчас отображаются первые 100 проектов из этого списка.
        </p>
      )}
      {projects.length === 0 ? (
        <p className="py-4 text-sm text-muted-foreground">Опубликованных проектов пока нет.</p>
      ) : (
        <ol className="divide-y divide-dashboard-border rounded-lg border border-dashboard-border">
          {ids.map((id, index) => {
            const project = projectsById.get(id);
            if (!project) return null;
            return (
              <li key={id} className="flex items-center gap-3 p-3">
                <span className="w-8 shrink-0 text-center text-sm text-muted-foreground tabular-nums" aria-hidden="true">{index + 1}</span>
                <div className="relative size-12 shrink-0 overflow-hidden rounded-sm border border-dashboard-border bg-dashboard-input">
                  {project.coverUrl && (
                    <Image unoptimized src={project.coverUrl} alt="" fill sizes="48px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-medium text-brand-milk">{project.title}</p>
                  <p className="truncate text-xs text-muted-foreground">/{project.slug}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button type="button" variant="outline" size="icon" aria-label={`Переместить ${project.title} вверх`} disabled={pending || index === 0} onClick={() => move(index, -1)}>
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </Button>
                  <Button type="button" variant="outline" size="icon" aria-label={`Переместить ${project.title} вниз`} disabled={pending || index === ids.length - 1} onClick={() => move(index, 1)}>
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {error && (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-sm text-red-400">{error}</p>
          <Button type="button" variant="outline" size="sm" disabled={pending} onClick={() => router.refresh()}>Обновить список</Button>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {pending ? "Сохранение…" : dirty ? "Есть несохранённые изменения" : `Проектов в списке: ${projects.length}`}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={!dirty || pending} onClick={() => { setIds(initialIds); setError(null); }}>
            Сбросить изменения
          </Button>
          <Button type="button" disabled={!dirty || pending} onClick={save} className="rounded-lg bg-brand-terracota-accent text-white hover:bg-brand-terracota">
            <Save className="size-4" aria-hidden="true" />
            Сохранить порядок
          </Button>
        </div>
      </div>
    </div>
  );
}
