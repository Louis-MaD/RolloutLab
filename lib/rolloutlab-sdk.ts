// Mock SDK for RolloutLab
export interface UserContext {
  userId: string
  plan?: string
  region?: string
  email?: string
  [key: string]: string | undefined
}

export const rolloutlab = {
  isEnabled(flagKey: string, _userContext: UserContext): boolean {
    // Mock implementation
    void flagKey
    return true
  },
  getVariant(flagKey: string, _userContext: UserContext): string {
    void flagKey
    return 'control'
  },
  track(eventName: string, metadata: Record<string, unknown>): void {
    console.log('[RolloutLab SDK]', eventName, metadata)
  }
}
