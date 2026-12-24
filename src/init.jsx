import '@mantine/core/styles/default-css-variables.layer.css'
import '@mantine/core/styles/global.layer.css'
import '@mantine/core/styles/UnstyledButton.layer.css'
import '@mantine/core/styles/CloseButton.layer.css'
import '@mantine/core/styles/Loader.layer.css'
import '@mantine/core/styles/Notification.layer.css'
import '@mantine/core/styles/Popover.layer.css'
import '@mantine/core/styles/Menu.layer.css'
import '@mantine/notifications/styles.layer.css'
import { MantineProvider } from '@mantine/core'
import { createNotificationsStore, Notifications } from '@mantine/notifications'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createInstance } from 'i18next'
import { StrictMode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { BrowserRouter, Route, Routes } from 'react-router'
import App from './App.jsx'
import { AppStateContext } from './appState.js'
import { createAuthStore } from './authStore.js'
import { createChatUiStore } from './chatUiStore.js'
import Header from './Header.jsx'
import LoginPage from './LoginPage.jsx'
import NetworkNotifications from './NetworkNotifications.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import RequireAuth from './RequireAuth.jsx'
import SignupPage from './SignupPage.jsx'
import ru from './locales/ru.json'
import './filterProfanity.js'
import './index.css'

export default async function init(socket, { persistSession = false } = {}) {
  const i18n = createInstance()
  await i18n.init({
    lng: 'ru',
    fallbackLng: 'ru',
    resources: { ru: { translation: ru } },
    interpolation: { escapeValue: false },
  })

  const queryClient = new QueryClient()
  const appState = {
    auth: createAuthStore(persistSession),
    chatUi: createChatUiStore(),
    notificationStore: createNotificationsStore(),
  }

  return (
    <StrictMode>
      <AppStateContext value={appState}>
        <I18nextProvider i18n={i18n}>
          <MantineProvider defaultColorScheme="auto">
            <Notifications store={appState.notificationStore} />
            <NetworkNotifications />
            <QueryClientProvider client={queryClient}>
              <BrowserRouter>
                <Header />
                <Routes>
                  <Route
                    path="/"
                    element={(
                      <RequireAuth>
                        <App socket={socket} />
                      </RequireAuth>
                    )}
                  />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </BrowserRouter>
            </QueryClientProvider>
          </MantineProvider>
        </I18nextProvider>
      </AppStateContext>
    </StrictMode>
  )
}
