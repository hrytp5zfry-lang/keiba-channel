'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const BET_TYPES = ['単勝', '複勝', '馬連', '馬単', '三連複', '三連単', 'ワイド']

export default function PredictionForm({ raceId }: { raceId: string }) {
  const router = useRouter()
  const [horseName, setHorseName] = useState('')
  const [betType, setBetType] = useState('単勝')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setError('予想を投稿するにはログインが必要です')
      setLoading(false)
      return
    }

    const { error: insertError } = await supabase.from('predictions').insert({
      race_id: raceId,
      user_id: user.id,
      horse_name: horseName,
      bet_type: betType,
      note,
    })

    if (insertError) {
      setError('予想の投稿に失敗しました')
      setLoading(false)
      return
    }

    setHorseName('')
    setBetType('単勝')
    setNote('')
    setSuccess(true)
    setLoading(false)
    router.refresh()

    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5">
      <h3 className="text-base font-semibold text-gray-800 mb-4">予想を投稿する</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              馬名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={horseName}
              onChange={(e) => setHorseName(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
              placeholder="例：アーモンドアイ"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">馬券の種類</label>
            <select
              value={betType}
              onChange={(e) => setBetType(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent bg-white"
            >
              {BET_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">コメント（任意）</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent resize-none"
            placeholder="予想の根拠やコメント"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3">
            予想を投稿しました！
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading || !horseName.trim()}
            className="bg-yellow-400 hover:bg-yellow-300 disabled:bg-yellow-200 text-yellow-900 font-bold px-6 py-2 rounded-lg text-sm transition-colors"
          >
            {loading ? '投稿中...' : '予想を投稿'}
          </button>
        </div>
      </form>
    </div>
  )
}
