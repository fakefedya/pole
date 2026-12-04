import Link from "next/link";

import {
  SiteStatus,
  statusPrimaryActionClass,
} from "@/components/layout/site-status";

export default function ProjectNotFound() {
  return (
    <SiteStatus
      code="404"
      title="Проект не найден"
      description="Возможно, проект снят с публикации или ссылка на него изменилась. Посмотрите другие интерьеры в нашем портфолио."
      primaryAction={
        <Link href="/projects" className={statusPrimaryActionClass}>
          Смотреть проекты
        </Link>
      }
    />
  );
}
