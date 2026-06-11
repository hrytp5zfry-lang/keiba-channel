import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function Home() {
  const supabase = await createClient()

  const { data: threads } = await supabase
    .from('threads')
    .select('id, title, post_count, created_at, updated_at, profiles(username), communities(name)')
    .order('updated_at', { ascending: false })
    .limit(20)

  const { data: races } = await supabase
    .from('races')
    .select('id, name, grade, race_date, venue')
    .order('race_date', { ascending: true })
    .limit(5)

  return (
    <div className="space-y-6">
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-800">🔥 最新スレッド</h2>
          <Link href="/threads/new" className="text-sm bg-green-700 text-white px-3 py-1 rounded hover:bg-green-600">
            スレッドを立てる
          </Link>
        </div>
        <div className="space-y-2">
          {!threads?.length && (
            <p className="text-gray-500 text-sm">まだスレッドがありません。最初のスレッドを立てましょう！</p>
          )}
          {threads?.map(t => (
            <Link key={t.id} href={`/threads/${t.id}`}
              className="block bg-white rounded-lg border border-gray-200 px-4 py-3 hover:border-green-400 transition">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-medium text-gray-900">{t.title}</span>
                  {t.communities && (
                    <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                      {(t.communities as any).name}
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{t.post_count}件</span>
              </div>
              <div className="mt-1 text-xs text-gray-400">
                {(t.profiles as any)?.username} · {new Date(t.created_at).toLocaleDateString('ja-JP')}
              </div>
            </Link>
          ))}
        </div>
        <Link href="/threads" className="block text-center text-sm text-green-700 mt-3 hover:underline">
          もっと見る →
        </Link>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-800 mb-3">🏆 直近のレース</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {races?.map(r => (
            <Link key={r.id} href={`/races/${r.id}`}
              className="bg-white rounded-lg border border-gray-200 px-4 py-3 hover:border-yellow-400 transition">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold bg-yellow-400 text-green-900 px-2 py-0.5 rounded">{r.grade}</span>
                <span className="font-medium text-sm text-gray-900">{r.name}</span>
              </div>
              <div className="mt-1 text-xs text-gray-400">{r.race_date} · {r.venue}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
