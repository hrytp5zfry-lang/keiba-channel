'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Props {
  userId: string
  initialUsername: string
  initialBio: string
  email: string
}

export default function ProfileForm({ userId, initialUsername, initialBio, email }: Props) {
  const router = useRouter()
  const [username, setUsername] = useState(initialUsername)
  const [bio, setBio] = useState(initialBio)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()
    const { error: upsertError } = await supabase.from('profiles').upsert({
      id: userId,
      username,
      bio,
      updated_at: new Date().toISOString(),
    })

    if (upsertError) {
      setError('プロフィールの更新に失敗しました')
      setLoading(false)
      return
    }

    setSuccess(true)
    setEditing(false)
    setLoading(false)
    router.refresh()
    setTimeout(() => setSuccess(false), 3000)
  }

  if (!editing) {
    return (
      <div>
        <div className="space-y-3 mb-4">
          <div>
            <span className="text-xs text-gray-400 block">メールアドレス</span>
            <span className="text-sm text-gray-700">{email}</span>
          </div>
          <div>
            <span className="text-xs text-gray-400 block">ユーザー名</span>
            <span className="text-sm text-gray-700">{username || '未設定'}</span>
          </div>
          <div>
            <span className="text-xs text-gray-400 block">自己紹介</span>
            <span className="text-sm text-gray-700 whitespace-pre-wrap">
              {bio || '未設定'}
            </span>
          </div>
        </div>
        {success && (
          <div className="text-sm text-green-700 bg-green-50 px-3 py-2 rounded-lg mb-3">
            プロフィールを更新しました
          </div>
        )}
        <button
          onClick={() => setEditing(true)}
          className="text-sm px-4 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors font-medium"
        >
          編集する
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          ユーザー名
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          maxLength={50}
          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
          placeholder="ユーザー名を入力"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">自己紹介</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          maxLength={300}
          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent resize-vertical"
          placeholder="競馬の楽しみ方や得意なコースなどを紹介しましょう"
        />
        <p className="text-xs text-gray-400 mt-1 text-right">{bio.length}/300</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="bg-green-800 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors"
        >
          {loading ? '保存中...' : '保存する'}
        </button>
        <button
          type="button"
          onClick={() => {
            setEditing(false)
            setUsername(initialUsername)
            setBio(initialBio)
          }}
          className="px-5 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors"
        >
          キャンセル
        </button>
      </div>
    </form>
  )
}
