'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export default function Header() {
  const [user, setUser] = useState<User | null>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <header className="bg-green-800 text-white shadow-md">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-wide">🏇 keiba-channel</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/threads" className="hover:text-green-200">スレッド</Link>
          <Link href="/communities" className="hover:text-green-200">コミュニティ</Link>
          <Link href="/races" className="hover:text-green-200">レース</Link>
          {user ? (
            <>
              <Link href="/threads/new" className="bg-yellow-400 text-green-900 px-3 py-1 rounded font-bold hover:bg-yellow-300">スレッド作成</Link>
              <Link href="/profile" className="hover:text-green-200">マイページ</Link>
              <button onClick={signOut} className="hover:text-green-200">ログアウト</button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="hover:text-green-200">ログイン</Link>
              <Link href="/auth/signup" className="bg-yellow-400 text-green-900 px-3 py-1 rounded font-bold hover:bg-yellow-300">新規登録</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
