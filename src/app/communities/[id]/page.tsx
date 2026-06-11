import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import CommunityActions from './CommunityActions'

export default async function CommunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: community } = await supabase
    .from('communities')
    .select(`
      id,
      name,
      description,
      is_private,
      created_at,
      community_members (count)
    `)
    .eq('id', id)
    .single()

  if (!community) notFound()

  const { data: threads } = await supabase
    .from('threads')
    .select(`
      id,
      title,
      created_at,
      profiles (username),
      posts (count)
    `)
    .eq('community_id', id)
    .order('created_at', { ascending: false })
    .limit(30)

  // Check membership
  let isMember = false
  let isPending = false

  if (user) {
    const { data: membership } = await supabase
      .from('community_members')
      .select('role, status')
      .eq('community_id', id)
      .eq('user_id', user.id)
      .single()

    if (membership) {
      if (membership.status === 'approved' || !membership.status) {
        isMember = true
      } else if (membership.status === 'pending') {
        isPending = true
      }
    }
  }

  const memberCount = community.community_members?.[0]?.count ?? 0
  const createdDate = new Date(community.created_at).toLocaleDateString('ja-JP')

  const canViewContent = !community.is_private || isMember

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-5">
        <Link href="/communities" className="text-sm text-green-700 hover:underline">
          ← コミュニティ一覧へ戻る
        </Link>
      </div>

      {/* Community header */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{community.name}</h1>
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                  community.is_private
                    ? 'bg-gray-100 text-gray-600'
                    : 'bg-green-100 text-green-700'
                }`}
              >
                {community.is_private ? '非公開' : '公開'}
              </span>
            </div>
            {community.description && (
              <p className="text-gray-600 text-sm mb-3">{community.description}</p>
            )}
            <div className="text-xs text-gray-400 flex gap-4">
              <span>メンバー {memberCount} 人</span>
              <span>作成日 {createdDate}</span>
            </div>
          </div>
          <div className="shrink-0">
            <CommunityActions
              communityId={id}
              isMember={isMember}
              isPrivate={community.is_private}
              isPending={isPending}
              userId={user?.id ?? null}
            />
          </div>
        </div>
      </div>

      {/* Threads */}
      {canViewContent ? (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">スレッド</h2>
            {isMember && (
              <Link
                href={`/threads/new?community=${id}`}
                className="text-sm bg-green-800 text-white px-4 py-1.5 rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                + 投稿
              </Link>
            )}
          </div>

          {!threads || threads.length === 0 ? (
            <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-xl text-sm">
              まだスレッドがありません
            </div>
          ) : (
            <div className="space-y-2">
              {threads.map((thread) => {
                const postCount = thread.posts?.[0]?.count ?? 0
                const date = new Date(thread.created_at).toLocaleDateString('ja-JP')
                return (
                  <Link
                    key={thread.id}
                    href={`/threads/${thread.id}`}
                    className="block bg-white border border-gray-200 rounded-xl px-5 py-4 hover:border-green-400 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">{thread.title}</h3>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                          <span>{(thread.profiles as unknown as { username: string } | null)?.username ?? '匿名'}</span>
                          <span>•</span>
                          <span>{date}</span>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                        {postCount} 件
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-2xl">
          <p className="text-lg font-medium mb-2">非公開コミュニティです</p>
          <p className="text-sm">参加申請して承認されるとコンテンツを閲覧できます</p>
        </div>
      )}
    </div>
  )
}
