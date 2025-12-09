import Link from 'next/link'
import { notFound } from 'next/navigation'
import { listItems } from '@/lib/directus/client'

export default async function CollectionListPage({ params, searchParams }: { params: { collection: string } | Promise<{ collection: string }>; searchParams: Record<string, string | string[] | undefined> }) {
	const resolvedParams = params instanceof Promise ? await params : params
	const { collection } = resolvedParams

	const disallowedCollections = new Set([
		'favicon.ico',
		'robots.txt',
		'sitemap.xml',
		'app.webmanifest',
	])

	if (!collection || disallowedCollections.has(collection) || collection.includes('.')) {
		notFound()
	}
	const { data } = await listItems<any>(collection, { limit: 50 })
	const fields = data.length ? Object.keys(data[0]) : ['id']
	return (
		<div className="p-6">
			<div className="flex items-center justify-between mb-4">
				<h1 className="text-2xl font-semibold">{collection}</h1>
				<Link href={`/${collection}/new`} className="px-3 py-2 rounded bg-black text-white text-sm">New</Link>
			</div>
			<div className="overflow-x-auto">
				<table className="min-w-full border border-gray-200 text-sm">
					<thead className="bg-gray-100">
						<tr>
							{fields.map((f) => (
								<th key={f} className="px-3 py-2 text-left">{f}</th>
							))}
							<th className="px-3 py-2 text-left">Actions</th>
						</tr>
					</thead>
					<tbody>
						{data.map((row: any) => (
							<tr key={row.id} className="border-t">
								{fields.map((f) => (
									<td key={f} className="px-3 py-2">{String(row[f])}</td>
								))}
								<td className="px-3 py-2">
									<Link href={`/${collection}/${row.id}/edit`} className="underline mr-3">Edit</Link>
									<form action={`/${collection}/${row.id}/delete`} method="post" className="inline">
										<button className="text-red-600 underline" type="submit">Delete</button>
									</form>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	)
}
