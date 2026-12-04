import { SiteStatus } from "@/components/layout/site-status";

export default function StudioNotFound() {
  return (
    <SiteStatus
      code="404"
      title="Такой страницы нет"
      description="Похоже, эта страница была перемещена или удалена. Вы можете вернуться на главную."
    />
  );
}
