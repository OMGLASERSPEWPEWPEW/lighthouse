import { create } from 'zustand'

interface UiStore {
  sidebarOpen: boolean
  eventFeedAutoScroll: boolean
  selectedEventId: string | null
  toggleSidebar: () => void
  toggleAutoScroll: () => void
  selectEvent: (id: string | null) => void
}

export const useUiStore = create<UiStore>((set) => ({
  sidebarOpen: true,
  eventFeedAutoScroll: true,
  selectedEventId: null,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleAutoScroll: () => set((s) => ({ eventFeedAutoScroll: !s.eventFeedAutoScroll })),
  selectEvent: (id) => set({ selectedEventId: id }),
}))
