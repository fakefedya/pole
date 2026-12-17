"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Eye, Link2, Mail, RefreshCw, BookOpen, MousePointer2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AggregatePeriod, AggregateReport, RankingItem } from "../lib/aggregate-report";

const number = (value: number) => new Intl.NumberFormat("ru-RU").format(value);
const dateLabel = (day: string) => `${day.slice(8, 10)}.${day.slice(5, 7)}.${day.slice(0, 4)}`;
const bucketLabel = (day: string, granularity: "day" | "month" | "year") =>
  granularity === "year" ? day.slice(0, 4) : granularity === "month"
    ? `${day.slice(5, 7)}.${day.slice(0, 4)}` : dateLabel(day);
const periods: { value: AggregatePeriod; label: string }[] = [
  { value: 7, label: "7 дней" }, { value: 30, label: "30 дней" }, { value: "all", label: "За всё время" },
];
const labelFor = (labels: Record<string, string>, key: string) => labels[key] ?? key;
const pageLabels: Record<string, string> = {
  "/": "Главная", "/links": "Страница ссылок", "/projects": "Проекты",
  "/prices": "Цены", "/materials": "Материалы", "/contacts": "Контакты",
  "/individual": "Индивидуальный проект", "/passport": "Паспорт стиля",
  "/ready": "Готовые решения", "/about": "О студии",
};
const linkLabels: Record<string, string> = { projects: "Портфолио", prices: "Цены", materials: "Материалы", home: "Сайт", vk: "VK", telegram: "Telegram", pinterest: "Pinterest" };
const sourceLabels: Record<string, string> = { instagram: "Instagram", vk: "VK", telegram: "Telegram", pinterest: "Pinterest", yandex: "Яндекс", google: "Google", internal: "Внутренний переход", direct: "Без реферера", other: "Другие" };
const materialLabels: Record<string, string> = { "renovation-budget": "Бюджет ремонта", "repair-planer": "Планер ремонта", "ergonomic-full": "Эргономика — комплект", "ergonomic-room": "Эргономика — комнаты", "ergonomic-kitchen": "Эргономика — кухня и санузел", "shopping-plan": "План покупок", "digital-planner": "Цифровой планер", "arrangement-instruction": "Инструкция по обустройству", "repair-and-finishing-details": "Узлы ремонта" };
const serviceLabels: Record<string, string> = { "full-design": "Полный дизайн-проект", "layout-plan": "Планировочное решение", "author-supervision": "Авторское сопровождение", procurement: "Комплектация", "style-passport": "Паспорт стиля", "ready-interior": "Готовые интерьеры", "ready-adaptation": "Адаптация интерьера", "shopping-capsule": "Шопинг-капсула" };
const cardClass = "min-w-0 border border-dashboard-input-border bg-brand-charcoal text-brand-milk";

function Ranking({ title, description, items, labels, limit = 7 }: {
  title: string; description: string; items: RankingItem[]; labels: Record<string, string>; limit?: number;
}) {
  const max = items.reduce((largest, item) => Math.max(largest, item.count), 1);
  return (
    <Card className={cardClass}>
      <CardHeader><CardTitle className="text-base">{title}</CardTitle><CardDescription>{description}</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 ? <p className="py-6 text-sm text-muted-foreground">Пока нет событий за период.</p> : items.slice(0, limit).map((item) => (
          <div key={item.key} className="space-y-2">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 break-words">{labelFor(labels, item.key)}</span>
              <span className="shrink-0 font-semibold tabular-nums">{number(item.count)}</span>
            </div>
            <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-dashboard-input">
              <div className="h-full rounded-full bg-brand-terracota-accent" style={{ width: `${item.count / max * 100}%` }} />
            </div>
          </div>
        ))}
        {items.length > limit && <p className="text-xs text-muted-foreground">Показано {limit} из {items.length} категорий</p>}
      </CardContent>
    </Card>
  );
}

export function AggregateOverview({ report, enabled }: { report: AggregateReport; enabled: boolean }) {
  const [period, setPeriod] = useState<AggregatePeriod>(30);
  const router = useRouter();
  const data = report.periods[period];
  const max = Math.max(1, ...data.trend.map((item) => item.views));
  const leads = report.leads?.[period] ?? null;
  const trendLabel = data.granularity === "year" ? "По годам" : data.granularity === "month" ? "По месяцам" : "По дням";
  const metrics = [
    { label: "Просмотры страниц", value: data.views, icon: Eye, hint: "Не уникальные посетители" },
    { label: "Просмотры /links", value: data.linksViews, icon: Link2, hint: "Страница ссылок" },
    { label: "Клики /links", value: data.linksClicks, icon: MousePointer2, hint: "Все семь ссылок" },
    { label: "Заявки", value: leads, icon: Mail, hint: "Сохранены в базе данных" },
    { label: "Открытия состава", value: data.materialDetails, icon: BookOpen, hint: "Полезные материалы" },
    { label: "Клики заказа услуг", value: data.serviceOrders, icon: ArrowUpRight, hint: "Не оплаченные заказы" },
  ];
  return (
    <section aria-labelledby="aggregate-title" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="aggregate-title" className="text-xl font-semibold text-brand-milk">Аналитика сайта</h2>
            <Badge variant="outline" className="border-dashboard-input-border text-muted-foreground">{enabled ? "Сбор включён" : "Сбор выключен"}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">Сводные события · МСК · {dateLabel(data.first)}–{dateLabel(report.today)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Период статистики" className="flex rounded-lg border border-dashboard-input-border bg-dashboard-input p-1">
            {periods.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)} className={cn("cursor-pointer whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm", period === value ? "bg-brand-charcoal text-brand-milk" : "text-muted-foreground hover:text-brand-milk")}>{label}</button>
            ))}
          </div>
          <button type="button" onClick={() => router.refresh()} title="Обновить статистику" aria-label="Обновить статистику" className="flex size-10 cursor-pointer items-center justify-center rounded-lg border border-dashboard-input-border bg-dashboard-input text-brand-milk hover:bg-brand-charcoal"><RefreshCw size={16} aria-hidden="true" /></button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        {metrics.map(({ label, value, icon: Icon, hint }) => (
          <Card key={label} className={cardClass}>
            <CardHeader className="gap-2">
              <div className="flex items-start justify-between gap-2"><CardDescription className="text-xs sm:text-sm">{label}</CardDescription><Icon size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" /></div>
              <CardTitle className="text-2xl font-semibold tabular-nums sm:text-3xl">{value === null ? "—" : number(value)}</CardTitle>
              <p className="text-xs text-muted-foreground">{hint}</p>
            </CardHeader>
          </Card>
        ))}
      </div>
      <Card className={cardClass}>
        <CardHeader><CardTitle className="text-base">Динамика просмотров</CardTitle><CardDescription>{trendLabel} · всего {number(data.views)}</CardDescription></CardHeader>
        <CardContent>
          {data.views === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">Нет просмотров за выбранный период.</p> : (
            <div>
              <div className="mb-2 flex justify-between text-xs text-muted-foreground"><span>Просмотры</span><span>Макс. {number(max)}</span></div>
              <div className="flex h-40 items-end gap-1 border-b border-dashboard-input-border sm:gap-2" role="group" aria-label={`Просмотры · ${trendLabel.toLowerCase()}`}>
                {data.trend.map((item) => (
                  <div key={item.day} className="flex h-full min-w-0 flex-1 items-end" title={`${bucketLabel(item.day, data.granularity)}: ${number(item.views)}`}>
                    <span className="sr-only">{bucketLabel(item.day, data.granularity)}: {number(item.views)} просмотров</span>
                    <div aria-hidden="true" className="w-full rounded-t-sm bg-brand-terracota-accent/80" style={{ height: `${item.views / max * 100}%` }} />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>{bucketLabel(data.trend[0].day, data.granularity)}</span><span>{bucketLabel(report.today, data.granularity)}</span></div>
            </div>
          )}
        </CardContent>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Ranking title="Популярные страницы" description="Просмотры разделов сайта без отдельных карточек проектов" items={data.pages} labels={pageLabels} limit={10} />
        <Ranking title="Популярные проекты" description="Просмотры отдельных страниц портфолио, включая повторные" items={data.projects} labels={report.projectLabels} limit={data.projects.length} />
        <Ranking title="Ссылки профиля" description="Клики на /links" items={data.links} labels={linkLabels} />
        <Ranking title="Источники просмотров" description="Категории источников, не атрибуция визитов" items={data.sources} labels={sourceLabels} limit={9} />
        <Ranking title="Источники /links" description="Просмотры страницы ссылок по источникам" items={data.linksSources} labels={sourceLabels} limit={9} />
        <Ranking title="Интерес к материалам" description="Открытия состава" items={data.materials} labels={materialLabels} />
        <Ranking title="Интерес к услугам" description="Клики заказа" items={data.services} labels={serviceLabels} />
        <Ranking title="Контакты" description="Клики по способам связи" items={data.contactChannels} labels={{ phone: "Телефон", email: "Почта", telegram: "Telegram" }} />
      </div>
      <details className="rounded-xl border border-dashboard-input-border bg-brand-charcoal p-4 text-brand-milk">
        <summary className="cursor-pointer text-sm font-semibold">Другие события · заказы материалов, загрузки, образцы и соцсети</summary>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Ranking title="Заказы материалов" description={`Клики: ${number(data.materialOrders)}`} items={data.orderItems} labels={materialLabels} />
          <Ranking title="Загрузки" description={`Клики: ${number(data.downloads)} · не подтверждённые скачивания`} items={data.downloadItems} labels={materialLabels} />
          <Ranking title="Образцы" description={`Клики: ${number(data.samples)}`} items={data.sampleItems} labels={serviceLabels} />
          <Ranking title="Соцсети" description="Клики на странице контактов" items={data.socials} labels={{}} />
          <Ranking title="Готовые решения" description="Переключения формата" items={data.formats} labels={{ interiors: "Интерьеры", capsules: "Капсулы" }} />
          <Card className={cardClass}><CardHeader><CardDescription>CTA связи</CardDescription><CardTitle className="text-3xl tabular-nums">{number(data.contactCta)}</CardTitle></CardHeader></Card>
        </div>
      </details>
      <p className="text-xs leading-relaxed text-muted-foreground">Счётчики не идентифицируют посетителей. Повторные просмотры и клики учитываются; боты, блокировщики и ошибки сети могут искажать данные. Заявки — фактические записи в БД, включая заявки до включения статистики. Текущий день неполный. Новые источники определяются только по рефереру; исторические категории могли учитывать UTM. Для удалённых проектов или изменённых адресов показывается сохранённый путь.</p>
    </section>
  );
}
