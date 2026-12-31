// The QueryClient is recreated on session changes. Only reuse recent browsing
// data within that session. Exam clocks and review queues must always be fresh.
export const recentList = { staleTime: 20_000, gcTime: 90_000 }
