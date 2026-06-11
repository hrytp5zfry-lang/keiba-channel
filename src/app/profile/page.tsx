import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ProfileForm from './ProfileForm'
import Link from 'next/link'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, bio')
    .eq('id', user.id)
    .single()

  const { data: threads } = await supabase
    .from('threads')
    .select('id, title, created_at, posts(count)')
    .eq('author_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20)

  const { data: predictions } = await supabase
    .from('predictions')
    .select('id, horse_name, bet_type, result, created_at, races(name)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20)

  const hitCount = predictions?.filter((p) => p.result === 'hit').length ?? 0
  const totalWithResult = predictions?.filter((p) => p.result === 'hit' || p.result === 'miss').length ?? 0
  const hitRate = totalWithResult > 0 ? Math.round((hitCount / totalWithResult) * 100) : null

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-green-800 mb-6">マイページ</h1>

      {/* Profile info + edit form */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
        <h2 className="text-base font-semibold text-gray-800 mb-4">プロフィール</h2>
        <ProfileForm
          userId={user.id}
          initialUsername={profile?.username ?? ''}
          initialBio={profile?.bio ?? ''}
          email={user.email ?? ''}
        />
      </div>

      {/* Prediction stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{predictions?.length ?? 0}</div>
          <div className="text-xs text-gray-500 mt-1">予想数</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-green-700">{hitCount}</div>
          <div className="text-xs text-gray-500 mt-1">的中数</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {hitRate !== null ? `${hitRate}%` : '-'}
          </div>
          <div className="text-xs text-gray-500 mt-1">的中率</div>
        </div>
      </div>

      {/* User's threads */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-800">投稿したスレッド</h2>
          <Link href="/threads/new" className="text-xs text-green-700 hover:underline">
            + 新しいスレッド
          </Link>
        </div>
        {!threads || threads.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">まだスレッドがありません</p>
        ) : (
          <div className="space-y-2">
            {threads.map((t) => {
              const postCount = t.posts?.[0]?.count ?? 0
              const date = new Date(t.created_at).toLocaleDateString('ja-JP')
              return (
                <Link
                  key={t.id}
                  href={`/threads/${t.id}`}
                  className="flex items-center justify-between gap-3 py-2.5 border-b border-gray-100 last:border-0 hover:text-green-800 transition-colors"
                >
                  <span className="text-sm text-gray-800 truncate">{t.title}</span>
                  <div className="shrink-0 flex items-center gap-2 text-xs text-gray-400">
                    <span>{postCount} 件</span>
                    <span>{date}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>

      {/* User's predictions */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5">
        <h2 className="text-base font-semibold text-gray-800 mb-4">予想履歴</h2>
        {!predictions || predictions.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">まだ予想がありません</p>
        ) : (
          <div className="space-y-2">
            {predictions.map((p) => {
              const date = new Date(p.created_at).toLocaleDateString('ja-JP')
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-2.5 border-b border-gray-100 last:border-0"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-800 truncate">
                        {p.horse_name}
                      </span>
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">
                        {p.bet_type}
                      </span>
                      {p.result === 'hit' && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                          的中
                        </span>
                      )}
                      {p.result === 'miss' && (
                        <span className="text-xs bg-red-100 text-red-500 px-2 py-0.5 rounded-full">
                          外れ
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      {(p.races as unknown as { name: string } | null)?.name ?? '不明なレース'}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-gray-400">{date}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
