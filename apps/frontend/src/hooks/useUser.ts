import { useEffect, useState } from 'react'
import { useSupabase } from './useSupabase'



export function useUser(){
  const [claims, setClaims] = useState<any>(null)
  const supabase = useSupabase()
  useEffect(() => {
     // Check for existing session using getClaims
    supabase.auth.getClaims().then(({ data: { claims } }: any) => {
      setClaims(claims)
    })
    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      supabase.auth.getClaims().then(({ data: { claims } }: any) => {
        setClaims(claims)
      })
    })
    return () => subscription.unsubscribe()
  }, [supabase])

  return {claims}

}