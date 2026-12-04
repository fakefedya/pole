import { SiteStatus } from "@/components/layout/site-status";

/** Handles URLs without a matching App Router route (also outside the studio group). */
export default function NotFound() {
  return (
    <main>
      <SiteStatus
        code="404"
        eyebrow="Страница не найдена / 404"
        title="Такой страницы нет"
        description="Возможно, ссылка устарела или адрес написан с ошибкой. Вернитесь на главную, чтобы продолжить знакомство со студией."
      />
    </main>
  );
}
