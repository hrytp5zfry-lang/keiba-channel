import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import ThreadSearch from './ThreadSearch'

export default async function ThreadsPage() {
  const supabase = await createClient()

  const { data: threads } = await supabase
    .from('threads')
    .select(`
      id,
      title,
      created_at,
      profiles (username),
      communities (name),
      posts (count)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-green-800">スレッド一覧</h1>
        <Link
          href="/threads/new"
          className="bg-green-800 hover:bg-green-700 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors"
        >
          + 新スレッド
        </Link>
      </div>

      <ThreadSearch threads={threads ?? []} />
    </div>
  )
}
