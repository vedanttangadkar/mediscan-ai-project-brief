// Routes Supabase email links through the v0 redirect proxy when configured,
// so they reach the preview; otherwise uses the current origin.
export function getAuthRedirectUrl(nextPath: string) {
  const callbackUrl = new URL(
    process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
      `${window.location.origin}/auth/callback`,
  )
  callbackUrl.searchParams.set('next', nextPath)
  return callbackUrl.toString()
}
