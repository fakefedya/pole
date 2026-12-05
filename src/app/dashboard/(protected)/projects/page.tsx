import { Suspense } from 'react'
import Link from 'next/link'
import { ArrowDownUp, ChevronDown, Plus } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DashboardPageSkeleton } from '@/features/dashboard/components/dashboard-page-skeleton'
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header'
import { ProjectsDataTable } from '@/features/projects/components/data-table'
import { ProjectOrderEditor } from '@/features/projects/components/project-order-editor'
import type { ProjectTableRow } from '@/features/projects/components/types'
import { PERMISSION, hasPermission } from '@/lib/auth/authorization'
import { requirePagePermission } from '@/features/auth/server/access'
import { listAdminProjects, listPortfolioProjects } from '@/features/projects/server/admin-queries'
import { getPublicImageUrl } from '@/lib/storage/public-image'

async function ProjectsList() {
	const session = await requirePagePermission(PERMISSION.PROJECT_READ)
	const projects = await listAdminProjects()
	const canCreate = hasPermission(session.user.role, PERMISSION.PROJECT_CREATE)
	const canEdit = hasPermission(session.user.role, PERMISSION.PROJECT_UPDATE)
	const portfolioProjects = canEdit ? (await listPortfolioProjects()).map((p) => ({
		id: p.id,
		title: p.title,
		slug: p.slug,
		coverUrl: p.coverImage ? getPublicImageUrl(p.coverImage.objectKey) : null,
	})) : []
	const rows: ProjectTableRow[] = projects.map((p) => ({
		id: p.id,
		title: p.title,
		slug: p.slug,
		status: p.status,
		location: p.location,
		areaSqM: p.areaSqM?.toString() ?? null,
		tags: p.tags,
		updatedAt: p.updatedAt.toISOString(),
		showOnHome: p.showOnHome,
		imageCount: p._count.images,
		coverUrl: p.coverImage ? getPublicImageUrl(p.coverImage.objectKey) : null,
	}))
	return (
		<main className='mx-auto w-full space-y-7'>
			<DashboardPageHeader
				title='Проекты'
				description='Управление портфолио STUDIO POLE'
				action={
					canCreate ? (
						<Link
							href='/dashboard/projects/new'
							className={cn(
								buttonVariants(),
								'h-9 rounded-sm border border-dashboard-input-border bg-dashboard-input px-4',
							)}
						>
							<Plus className='size-4' /> Создать проект
						</Link>
					) : undefined
				}
			/>
			{canEdit && (
				<details className='group rounded-xl border border-dashboard-border bg-dashboard-input'>
					<summary className='flex cursor-pointer items-center gap-2 p-4 text-sm font-medium text-brand-milk focus-visible:outline-2 focus-visible:outline-brand-terracota-accent [&::-webkit-details-marker]:hidden'>
						<ArrowDownUp className='size-4' aria-hidden='true' />
						Порядок проектов на сайте
						<span className='ml-auto text-xs text-muted-foreground'>{portfolioProjects.length}</span>
						<ChevronDown className='size-4 transition-transform group-open:rotate-180' aria-hidden='true' />
					</summary>
					<ProjectOrderEditor
						key={JSON.stringify(portfolioProjects.map((p) => p.id))}
						projects={portfolioProjects}
					/>
				</details>
			)}
			<ProjectsDataTable projects={rows} canEdit={canEdit} />
		</main>
	)
}
export default function ProjectsPage() {
	return (
		<Suspense fallback={<DashboardPageSkeleton variant='table' />}>
			<ProjectsList />
		</Suspense>
	)
}