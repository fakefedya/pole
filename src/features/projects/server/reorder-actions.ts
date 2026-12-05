"use server";

import { updateTag, revalidatePath } from "next/cache";
import { assertMutationPermission } from "@/features/auth/server/access";
import { PERMISSION } from "@/lib/auth/authorization";
import { lockFeaturedMutations, serializable } from "@/lib/db/transaction-guards";
import { portfolioOrderBy, portfolioWhere } from "./portfolio-order";

type ReorderResult = { error: string | null };

const isIdList = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.every((id: unknown) => typeof id === "string" && id.length > 0 && id.length <= 128) &&
  new Set(value).size === value.length;

export async function reorderPortfolioAction(
  expectedIds: string[],
  orderedIds: string[],
): Promise<ReorderResult> {
  await assertMutationPermission(PERMISSION.PROJECT_UPDATE);

  if (!isIdList(expectedIds) || !isIdList(orderedIds) || expectedIds.length !== orderedIds.length) {
    return { error: "Некорректный список проектов." };
  }
  const expectedSet = new Set(expectedIds);
  if (!orderedIds.every((id) => expectedSet.has(id))) {
    return { error: "Некорректный список проектов." };
  }

  try {
    const saved = await serializable(async (tx) => {
      await lockFeaturedMutations(tx);
      const current = await tx.project.findMany({
        where: portfolioWhere,
        orderBy: portfolioOrderBy,
        select: { id: true, portfolioOrder: true, updatedAt: true },
      });
      // Reject stale lists, including concurrent publication, hiding and deletion.
      if (current.length !== expectedIds.length ||
          current.some((project, index) => project.id !== expectedIds[index])) {
        return false;
      }

      const byId = new Map(current.map((project) => [project.id, project]));
      for (const [index, id] of orderedIds.entries()) {
        const project = byId.get(id);
        if (!project) throw new Error("Portfolio project missing");
        const portfolioOrder = index + 1;
        if (project.portfolioOrder === portfolioOrder) continue;
        await tx.project.update({
          where: { id },
          // Do not change the content revision or the SEO/content modification date.
          data: { portfolioOrder, updatedAt: project.updatedAt },
        });
      }
      return true;
    });
    if (!saved) {
      return { error: "Список проектов уже изменился. Обновите список и повторите перестановку." };
    }
  } catch (error) {
    console.error("Portfolio order update failed", error);
    return { error: "Не удалось сохранить порядок проектов. Попробуйте ещё раз." };
  }

  // Do not invalidate the independent homepage ordering.
  updateTag("published-projects");
  revalidatePath("/projects");
  revalidatePath("/dashboard/projects");
  return { error: null };
}
