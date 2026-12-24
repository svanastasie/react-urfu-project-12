import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import { useAppState } from './appState.js'

export function createChatUiStore() {
  return createStore((set) => ({
    activeChannelId: null,
    activeModal: null,
    setActiveChannelId: (activeChannelId) => set({ activeChannelId }),
    setActiveModal: (activeModal) => set({ activeModal }),
    clearRemovedChannel: (channelId) => set((state) => ({
      activeChannelId: state.activeChannelId === channelId ? null : state.activeChannelId,
      activeModal: state.activeModal?.channelId === channelId ? null : state.activeModal,
    })),
  }))
}

export function useChatUiStore(selector) {
  return useStore(useAppState().chatUi, selector)
}
