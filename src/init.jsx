import { StrictMode } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import App from './App.jsx'
import LoginPage from './LoginPage.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import RequireAuth from './RequireAuth.jsx'
import './index.css'

export default async function init(socket) {
  return (
    <StrictMode>
      <BrowserRouter>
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
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </StrictMode>
  )
}
