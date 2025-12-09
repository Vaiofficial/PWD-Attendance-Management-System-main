import { directusGet } from '@/lib/directus/client'

export default async function EditGenericItemPage({ params }: { params: { collection: string; id: string } }) {
	const { collection, id } = params
	const { data } = await directusGet<{ data: any }>(`/items/${collection}/${id}`)
	return (
		<div className="p-6 max-w-2xl">
			<h1 className="text-2xl font-semibold mb-4">Edit {collection}</h1>
			<form action={`/${collection}/${id}/update`} method="post" className="space-y-3">
				<input type="hidden" name="collection" value={collection} />
				<input type="hidden" name="id" value={id} />
				<textarea name="json" className="w-full border rounded p-2 font-mono text-sm" rows={16} defaultValue={JSON.stringify(data, null, 2)} />
				<button className="bg-black text-white px-4 py-2 rounded" type="submit">Save</button>
			</form>
		</div>
	)
}
