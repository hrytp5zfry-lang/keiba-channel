import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function CommunitiesPage() {
  const supabase = await createClient()

  const { data: communities } = await supabase
    .from('communities')
    .select(`
      id,
      name,
      description,
      is_private,
      created_at,
      community_members (count)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-green-800">コミュニティ</h1>
        <Link
          href="/communities/new"
          className="bg-green-800 hover:bg-green-700 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors"
        >
          + コミュニティを作成
        </Link>
      </div>

      {!communities || communities.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-2">コミュニティはまだありません</p>
          <p className="text-sm">最初のコミュニティを作成しましょう！</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {communities.map((community) => {
            const memberCount = community.community_members?.[0]?.count ?? 0

            return (
              <Link
                key={community.id}
                href={`/communities/${community.id}`}
                className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-green-400 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h2 className="font-bold text-gray-900 text-base">{community.name}</h2>
                  <span
                    className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${
                      community.is_private
                        ? 'bg-gray-100 text-gray-600'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {community.is_private ? '非公開' : '公開'}
                  </span>
                </div>
                {community.description && (
                  <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                    {community.description}
                  </p>
                )}
                <div className="text-xs text-gray-400">
                  メンバー {memberCount} 人
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
