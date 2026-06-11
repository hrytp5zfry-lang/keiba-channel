import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

const GRADE_STYLES: Record<string, string> = {
  G1: 'bg-yellow-400 text-yellow-900 font-bold',
  G2: 'bg-gray-300 text-gray-800 font-semibold',
  G3: 'bg-orange-200 text-orange-800 font-semibold',
  OP: 'bg-blue-100 text-blue-800',
}

export default async function RacesPage() {
  const supabase = await createClient()

  const { data: races } = await supabase
    .from('races')
    .select('id, name, grade, venue, race_date, created_at')
    .order('race_date', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-green-800 mb-6">レース一覧</h1>

      {!races || races.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          レース情報はまだありません
        </div>
      ) : (
        <div className="space-y-2">
          {races.map((race) => {
            const date = race.race_date
              ? new Date(race.race_date).toLocaleDateString('ja-JP')
              : '日程未定'
            const gradeStyle = race.grade ? (GRADE_STYLES[race.grade] ?? 'bg-gray-100 text-gray-600') : 'bg-gray-100 text-gray-600'

            return (
              <Link
                key={race.id}
                href={`/races/${race.id}`}
                className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl px-5 py-4 hover:border-green-400 hover:shadow-sm transition-all"
              >
                {race.grade && (
                  <span className={`shrink-0 text-xs px-2.5 py-1 rounded-full ${gradeStyle}`}>
                    {race.grade}
                  </span>
                )}
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-gray-900 truncate">{race.name}</h2>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
                    {race.venue && <span>{race.venue}</span>}
                    <span>•</span>
                    <span>{date}</span>
                  </div>
                </div>
                <svg
                  className="w-4 h-4 text-gray-300 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
