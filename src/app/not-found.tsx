import { SiteStatus } from "@/components/layout/site-status";

export default function NotFound() {
  return (
    <main>
      <SiteStatus
        code="404"
        title="Такой страницы нет"
        description="Возможно, ссылка устарела или адрес написан с ошибкой. Вернитесь на главную, чтобы продолжить знакомство со студией."
      />
    </main>
  );
}
