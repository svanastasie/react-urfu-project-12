import { create } from 'zustand'

export const useChatUiStore = create((set) => ({
  activeChannelId: null,
  activeModal: null,
  setActiveChannelId: (activeChannelId) => set({ activeChannelId }),
  setActiveModal: (activeModal) => set({ activeModal }),
  clearRemovedChannel: (channelId) => set((state) => ({
    activeChannelId: state.activeChannelId === channelId ? null : state.activeChannelId,
    activeModal: state.activeModal?.channelId === channelId ? null : state.activeModal,
  })),
}))
