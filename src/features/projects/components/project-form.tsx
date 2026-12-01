"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useState,
  useRef,
  type SubmitEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  DashboardInputField,
  DashboardTextareaField,
  DashboardSelectField,
  DashboardCheckboxField,
} from "@/features/dashboard/components/dashboard-form-controls";
import {
  saveProjectAction,
  type ProjectActionState,
} from "@/features/projects/server/actions";
import { MAX_FEATURED_PROJECTS } from "@/features/projects/config/featured-projects";

const initialProjectActionState: ProjectActionState = { error: null };
const statusOptions = [
  { value: "DRAFT", label: "Черновик" },
  { value: "HIDDEN", label: "Скрыт" },
  { value: "PUBLISHED", label: "Опубликован" },
] as const;

export type ProjectFormInitial = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  tags: string[];
  location: string | null;
  style: string | null;
  designDuration: string | null;
  areaSqM: string | null;
  year: number | null;
  description: string;
  status: "DRAFT" | "HIDDEN" | "PUBLISHED";
  showOnHome: boolean;
  homeOrder: number;
  hasCover?: boolean;
  contentRevision?: number;
};

export function ProjectForm({
  project,
  featuredCount = 0,
}: {
  project?: ProjectFormInitial;
  featuredCount?: number;
}) {
  const router = useRouter();
  const revision = useRef(project?.contentRevision ?? 0);
  const [state, formAction, pending] = useActionState(
    saveProjectAction,
    initialProjectActionState,
  );
  const [status, setStatus] = useState<string>(project?.status ?? "DRAFT");
  const [showOnHome, setShowOnHome] = useState(project?.showOnHome ?? false);
  const errors = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.error) toast.error(state.error);
  }, [state.error]);
  useEffect(() => {
    if (state.savedAt) {
      if (state.revision !== undefined) revision.current = state.revision;
      toast.success("Изменения проекта сохранены.");
      router.refresh();
    }
  }, [state.savedAt, state.revision, router]);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const values = new FormData(event.currentTarget);
    if (project) values.set("expectedRevision", String(revision.current));

    startTransition(() => {
      formAction(values);
    });
  }

  return (
    <form
      id="project-editor-form"
      onSubmit={handleSubmit}
      noValidate
      className="min-w-0 space-y-6"
    >
      {project && <input type="hidden" name="projectId" value={project.id} />}
      <div className="border-dashboard-border bg-dashboard-background/95 sticky top-0 z-20 -mx-2 flex flex-wrap items-center justify-between gap-3 border-b px-2 py-4 backdrop-blur-md">
        <div className="min-w-0">
          <Link
            href="/dashboard/projects"
            className="text-muted-foreground hover:text-brand-milk inline-flex items-center gap-2 text-xs"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Все проекты
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-brand-milk text-2xl font-semibold tracking-tight">
              {project ? "Редактирование проекта" : "Новый проект"}
            </h1>
            <Badge variant="outline" className="text-brand-milk">
              {statusOptions.find((item) => item.value === status)?.label ??
                "Черновик"}
            </Badge>
          </div>
          {project && (
            <p className="text-muted-foreground mt-1 truncate text-xs">
              {project.title}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button type="submit" disabled={pending} className="rounded-md">
            {pending ? (
              "Сохранение…"
            ) : (
              <>
                <Save className="size-4" aria-hidden="true" /> Сохранить
              </>
            )}
          </Button>
        </div>
      </div>
      {project && (
        <nav
          aria-label="Разделы проекта"
          className="flex flex-wrap gap-2 text-xs"
        >
          <a
            href="#project-main"
            className="border-dashboard-border text-brand-milk hover:bg-dashboard-input rounded-md border px-3 py-2"
          >
            Основное
          </a>
          <a
            href="#project-description"
            className="border-dashboard-border text-brand-milk hover:bg-dashboard-input rounded-md border px-3 py-2"
          >
            Описание
          </a>
          <a
            href="#project-publication"
            className="border-dashboard-border text-brand-milk hover:bg-dashboard-input rounded-md border px-3 py-2"
          >
            Публикация
          </a>
          <a
            href="#project-gallery"
            className="border-dashboard-border text-brand-milk hover:bg-dashboard-input rounded-md border px-3 py-2"
          >
            Галерея
          </a>
        </nav>
      )}
      <section id="project-main" className="scroll-mt-28">
        <Card className="border-dashboard-border bg-dashboard-background text-brand-milk">
          <CardHeader>
            <CardTitle>Основное</CardTitle>
            <CardDescription>
              Название, адрес страницы и описание
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <DashboardInputField
              id="title"
              name="title"
              label="Название *"
              defaultValue={project?.title}
              error={errors.title}
            />
            <DashboardInputField
              id="slug"
              name="slug"
              label="URL-адрес (латиницей) *"
              defaultValue={project?.slug}
              error={errors.slug}
            />
            <div className="sm:col-span-2">
              <DashboardTextareaField
                id="summary"
                name="summary"
                label="Краткое описание"
                defaultValue={project?.summary ?? ""}
                maxLength={320}
                error={errors.summary}
              />
            </div>
            <div className="sm:col-span-2">
              <DashboardInputField
                id="tagsText"
                name="tagsText"
                label="Теги через запятую"
                defaultValue={project?.tags.join(", ") ?? ""}
                error={errors.tagsText}
                placeholder="Квартира, минимализм, светлый интерьер"
              />
            </div>
            <DashboardInputField
              id="location"
              name="location"
              label="Локация"
              defaultValue={project?.location ?? ""}
              error={errors.location}
            />
            <DashboardInputField
              id="style"
              name="style"
              label="Стиль"
              defaultValue={project?.style ?? ""}
              error={errors.style}
            />
            <DashboardInputField
              id="areaSqM"
              name="areaSqM"
              label="Площадь, м²"
              defaultValue={project?.areaSqM ?? ""}
              error={errors.areaSqM}
            />
            <DashboardInputField
              id="designDuration"
              name="designDuration"
              label="Срок разработки"
              defaultValue={project?.designDuration ?? ""}
              error={errors.designDuration}
            />
            <DashboardInputField
              id="year"
              name="year"
              label="Год"
              defaultValue={project?.year ?? ""}
              error={errors.year}
            />
          </CardContent>
        </Card>
      </section>
      <section id="project-description" className="scroll-mt-28">
        <Card className="border-dashboard-border bg-dashboard-background text-brand-milk">
          <CardHeader>
            <CardTitle>Описание проекта</CardTitle>
            <CardDescription>
              Абзацы разделяйте пустой строкой. Заголовок: ## Название
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DashboardTextareaField
              id="description"
              name="description"
              label="Текст проекта"
              rows={9}
              defaultValue={project?.description ?? ""}
              error={errors.description}
            />
          </CardContent>
        </Card>
      </section>
      <section id="project-publication" className="scroll-mt-28">
        <Card className="border-dashboard-border bg-dashboard-background text-brand-milk">
          <CardHeader>
            <CardTitle>Публикация</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <input type="hidden" name="status" value={status} />
            <DashboardSelectField
              id="status"
              label="Статус"
              value={status}
              onValueChange={setStatus}
              options={
                project
                  ? statusOptions
                  : statusOptions.filter((item) => item.value !== "PUBLISHED")
              }
              error={errors.status}
            />
            <DashboardInputField
              id="homeOrder"
              name="homeOrder"
              type="number"
              label="Порядок на главной"
              defaultValue={project?.homeOrder ?? 0}
              min={0}
              max={10000}
              error={errors.homeOrder}
            />
            <div className="sm:col-span-2">
              <DashboardCheckboxField
                id="showOnHome"
                label="Показывать на главной после публикации"
                checked={showOnHome}
                onCheckedChange={setShowOnHome}
                error={errors.showOnHome}
              />
              <p className="text-muted-foreground mt-2 text-xs">
                На главной: {featuredCount} из {MAX_FEATURED_PROJECTS} мест
                занято.
                {featuredCount >= MAX_FEATURED_PROJECTS &&
                !(project?.status === "PUBLISHED" && project.showOnHome)
                  ? " Для добавления нового проекта сначала уберите другой с главной."
                  : ""}
              </p>
              {showOnHome && (
                <input type="hidden" name="showOnHome" value="on" />
              )}
            </div>
            <p className="text-muted-foreground text-xs sm:col-span-2">
              {!project
                ? "Создайте черновик, затем загрузите фотографии и выберите обложку."
                : project.hasCover
                  ? "Обложка назначена. Проект готов к публикации."
                  : "Выберите обложку в галерее: без неё публикация недоступна."}
            </p>
          </CardContent>
        </Card>
      </section>
    </form>
  );
}
