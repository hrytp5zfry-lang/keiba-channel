'use client'

import { useState } from 'react'
import Link from 'next/link'

interface Thread {
  id: string
  title: string
  created_at: string
  profiles: { username: string } | { username: string }[] | null
  communities: { name: string } | { name: string }[] | null
  posts: { count: number }[]
}

function getUsername(profiles: Thread['profiles']): string {
  if (!profiles) return '匿名'
  if (Array.isArray(profiles)) return profiles[0]?.username ?? '匿名'
  return profiles.username
}

function getCommunityName(communities: Thread['communities']): string | null {
  if (!communities) return null
  if (Array.isArray(communities)) return communities[0]?.name ?? null
  return communities.name
}

export default function ThreadSearch({ threads }: { threads: Thread[] }) {
  const [query, setQuery] = useState('')

  const filtered = threads.filter((t) =>
    t.title.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div>
      <div className="mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="スレッドを検索..."
          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          {query ? `「${query}」に一致するスレッドはありません` : 'スレッドがありません'}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((thread) => {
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
                    <h2 className="font-semibold text-gray-900 truncate">{thread.title}</h2>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                      <span>{getUsername(thread.profiles)}</span>
                      {getCommunityName(thread.communities) && (
                        <>
                          <span>•</span>
                          <span className="text-green-700">{getCommunityName(thread.communities)}</span>
                        </>
                      )}
                      <span>•</span>
                      <span>{date}</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                      {postCount} 件
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
