'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function ReplyForm({ threadId }: { threadId: string }) {
  const router = useRouter()
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setError('返信するにはログインが必要です')
      setLoading(false)
      return
    }

    const { error: insertError } = await supabase.from('posts').insert({
      thread_id: threadId,
      author_id: user.id,
      content,
    })

    if (insertError) {
      setError('返信の投稿に失敗しました')
      setLoading(false)
      return
    }

    setContent('')
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5">
      <h3 className="text-base font-semibold text-gray-800 mb-3">返信する</h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          rows={4}
          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent resize-vertical"
          placeholder="返信を入力してください..."
        />
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
            {error}
          </div>
        )}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading || !content.trim()}
            className="bg-green-800 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold px-6 py-2 rounded-lg text-sm transition-colors"
          >
            {loading ? '投稿中...' : '返信を投稿'}
          </button>
        </div>
      </form>
    </div>
  )
}
