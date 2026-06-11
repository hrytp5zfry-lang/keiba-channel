'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Props {
  communityId: string
  isMember: boolean
  isPrivate: boolean
  isPending: boolean
  userId: string | null
}

export default function CommunityActions({
  communityId,
  isMember,
  isPrivate,
  isPending,
  userId,
}: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  if (!userId) {
    return (
      <p className="text-sm text-gray-500">
        参加するには{' '}
        <a href="/auth/login" className="text-green-700 hover:underline font-medium">
          ログイン
        </a>{' '}
        してください
      </p>
    )
  }

  const handleJoin = async () => {
    setLoading(true)
    const supabase = createClient()

    if (isPrivate) {
      // Send join request (status = 'pending')
      await supabase.from('community_members').insert({
        community_id: communityId,
        user_id: userId,
        role: 'member',
        status: 'pending',
      })
      setMessage('参加申請を送信しました')
    } else {
      await supabase.from('community_members').insert({
        community_id: communityId,
        user_id: userId,
        role: 'member',
        status: 'approved',
      })
    }

    setLoading(false)
    router.refresh()
  }

  const handleLeave = async () => {
    if (!confirm('コミュニティを退会しますか？')) return
    setLoading(true)
    const supabase = createClient()
    await supabase
      .from('community_members')
      .delete()
      .eq('community_id', communityId)
      .eq('user_id', userId)
    setLoading(false)
    router.refresh()
  }

  if (message) {
    return (
      <div className="text-sm text-green-700 font-medium bg-green-50 px-4 py-2 rounded-lg">
        {message}
      </div>
    )
  }

  if (isMember) {
    return (
      <button
        onClick={handleLeave}
        disabled={loading}
        className="text-sm px-5 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
      >
        {loading ? '処理中...' : '退会する'}
      </button>
    )
  }

  if (isPending) {
    return (
      <span className="text-sm text-yellow-700 bg-yellow-50 px-4 py-2 rounded-lg font-medium">
        申請中
      </span>
    )
  }

  return (
    <button
      onClick={handleJoin}
      disabled={loading}
      className="text-sm px-5 py-2 bg-green-800 text-white rounded-lg hover:bg-green-700 disabled:bg-green-400 transition-colors font-semibold"
    >
      {loading ? '処理中...' : isPrivate ? '参加申請する' : 'コミュニティに参加'}
    </button>
  )
}
