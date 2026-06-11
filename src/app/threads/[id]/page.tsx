import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ReplyForm from './ReplyForm'

export default async function ThreadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: thread } = await supabase
    .from('threads')
    .select(`
      id,
      title,
      body,
      created_at,
      profiles (username),
      communities (id, name)
    `)
    .eq('id', id)
    .single()

  if (!thread) notFound()

  const { data: posts } = await supabase
    .from('posts')
    .select(`
      id,
      content,
      created_at,
      profiles (username)
    `)
    .eq('thread_id', id)
    .order('created_at', { ascending: true })

  const threadDate = new Date(thread.created_at).toLocaleString('ja-JP')

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-5">
        <Link href="/threads" className="text-sm text-green-700 hover:underline">
          ← スレッド一覧へ戻る
        </Link>
      </div>

      {/* Thread body */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-2 mb-3">
          {(thread.communities as unknown as { id: string; name: string } | null) && (
            <Link
              href={`/communities/${(thread.communities as unknown as { id: string; name: string }).id}`}
              className="text-xs bg-green-100 text-green-800 px-2.5 py-1 rounded-full font-medium hover:bg-green-200 transition-colors"
            >
              {(thread.communities as unknown as { id: string; name: string }).name}
            </Link>
          )}
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-4">{thread.title}</h1>
        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{thread.body}</p>
        <div className="flex items-center gap-3 mt-5 pt-4 border-t border-gray-100 text-xs text-gray-400">
          <span>{(thread.profiles as unknown as { username: string } | null)?.username ?? '匿名'}</span>
          <span>•</span>
          <span>{threadDate}</span>
        </div>
      </div>

      {/* Posts / replies */}
      <div className="mb-6">
        <h2 className="text-base font-semibold text-gray-700 mb-3">
          返信 {posts?.length ?? 0} 件
        </h2>
        {posts && posts.length > 0 ? (
          <div className="space-y-3">
            {posts.map((post, idx) => {
              const postDate = new Date(post.created_at).toLocaleString('ja-JP')
              return (
                <div key={post.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                  <div className="flex items-center gap-2 mb-2 text-xs text-gray-400">
                    <span className="font-medium text-gray-600">
                      {(post.profiles as unknown as { username: string } | null)?.username ?? '匿名'}
                    </span>
                    <span>•</span>
                    <span>#{idx + 1}</span>
                    <span>•</span>
                    <span>{postDate}</span>
                  </div>
                  <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">
                    {post.content}
                  </p>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400 text-sm bg-gray-50 rounded-xl">
            まだ返信がありません。最初の返信を投稿しましょう！
          </div>
        )}
      </div>

      {/* Reply form */}
      <ReplyForm threadId={id} />
    </div>
  )
}
