import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import PredictionForm from './PredictionForm'

const GRADE_STYLES: Record<string, string> = {
  G1: 'bg-yellow-400 text-yellow-900 font-bold',
  G2: 'bg-gray-300 text-gray-800 font-semibold',
  G3: 'bg-orange-200 text-orange-800 font-semibold',
  OP: 'bg-blue-100 text-blue-800',
}

export default async function RaceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: race } = await supabase
    .from('races')
    .select('id, name, grade, venue, race_date, description')
    .eq('id', id)
    .single()

  if (!race) notFound()

  const { data: predictions } = await supabase
    .from('predictions')
    .select(`
      id,
      horse_name,
      bet_type,
      note,
      result,
      created_at,
      profiles (username)
    `)
    .eq('race_id', id)
    .order('created_at', { ascending: false })

  const date = race.race_date
    ? new Date(race.race_date).toLocaleDateString('ja-JP', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '日程未定'

  const gradeStyle = race.grade ? (GRADE_STYLES[race.grade] ?? 'bg-gray-100 text-gray-600') : null

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-5">
        <Link href="/races" className="text-sm text-green-700 hover:underline">
          ← レース一覧へ戻る
        </Link>
      </div>

      {/* Race info */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-3 mb-3">
          {gradeStyle && (
            <span className={`text-sm px-3 py-1 rounded-full ${gradeStyle}`}>
              {race.grade}
            </span>
          )}
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">{race.name}</h1>
        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
          {race.venue && (
            <div className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              {race.venue}
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {date}
          </div>
        </div>
        {race.description && (
          <p className="text-gray-600 text-sm mt-4 leading-relaxed">{race.description}</p>
        )}
      </div>

      {/* Prediction form */}
      <div className="mb-6">
        <PredictionForm raceId={id} />
      </div>

      {/* Predictions list */}
      <div>
        <h2 className="text-base font-semibold text-gray-700 mb-3">
          みんなの予想 {predictions?.length ?? 0} 件
        </h2>

        {!predictions || predictions.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm bg-gray-50 rounded-xl">
            まだ予想がありません。最初に予想を投稿しましょう！
          </div>
        ) : (
          <div className="space-y-3">
            {predictions.map((p) => {
              const predDate = new Date(p.created_at).toLocaleDateString('ja-JP')
              return (
                <div key={p.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-bold text-gray-900">{p.horse_name}</span>
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-medium">
                      {p.bet_type}
                    </span>
                    {p.result === 'hit' && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                        的中
                      </span>
                    )}
                    {p.result === 'miss' && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                        外れ
                      </span>
                    )}
                  </div>
                  {p.note && (
                    <p className="text-sm text-gray-600 mb-2">{p.note}</p>
                  )}
                  <div className="text-xs text-gray-400 flex gap-3">
                    <span>{(p.profiles as unknown as { username: string } | null)?.username ?? '匿名'}</span>
                    <span>•</span>
                    <span>{predDate}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
