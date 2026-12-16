export type AppUser = { uid: string; name: string; email: string }

export type AuthApi = {
  watch(onChange: (user: AppUser | null) => void): () => void
  signIn(): Promise<void>
  signOut(): Promise<void>
}
