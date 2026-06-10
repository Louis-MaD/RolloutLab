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
    void _userContext
    return true
  },
  getVariant(flagKey: string, _userContext: UserContext): string {
    void flagKey
    void _userContext
    return 'control'
  },
  track(eventName: string, metadata: Record<string, unknown>): void {
    console.log('[RolloutLab SDK]', eventName, metadata)
  }
}
