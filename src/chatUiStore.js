import { create } from 'zustand'

export const useChatUiStore = create((set) => ({
  activeChannelId: null,
  activeModal: null,
  setActiveChannelId: (activeChannelId) => set({ activeChannelId }),
  setActiveModal: (activeModal) => set({ activeModal }),
}))
