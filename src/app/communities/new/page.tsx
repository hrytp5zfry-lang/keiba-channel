'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function NewCommunityPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setError('ログインが必要です')
      setLoading(false)
      return
    }

    const { data, error: insertError } = await supabase
      .from('communities')
      .insert({ name, description, is_private: isPrivate, owner_id: user.id })
      .select('id')
      .single()

    if (insertError) {
      setError('コミュニティの作成に失敗しました')
      setLoading(false)
      return
    }

    // Add self as member with role='owner'
    await supabase.from('community_members').insert({
      community_id: data.id,
      user_id: user.id,
      role: 'owner',
    })

    router.push(`/communities/${data.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/communities" className="text-sm text-green-700 hover:underline">
          ← コミュニティ一覧へ戻る
        </Link>
        <h1 className="text-2xl font-bold text-green-800 mt-3">コミュニティを作成</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              コミュニティ名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={100}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
              placeholder="例：G1予想倶楽部"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              説明（任意）
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={500}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent resize-vertical"
              placeholder="コミュニティの目的や説明を入力してください"
            />
          </div>

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="sr-only"
                />
                <div
                  className={`w-11 h-6 rounded-full transition-colors ${
                    isPrivate ? 'bg-green-700' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform ${
                      isPrivate ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </div>
              </div>
              <span className="text-sm font-medium text-gray-700">非公開コミュニティにする</span>
            </label>
            <p className="text-xs text-gray-400 mt-1 ml-14">
              非公開の場合、参加申請を承認した人だけが閲覧できます
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-green-800 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold py-2.5 rounded-lg transition-colors"
            >
              {loading ? '作成中...' : 'コミュニティを作成'}
            </button>
            <Link
              href="/communities"
              className="px-6 py-2.5 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors"
            >
              キャンセル
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
