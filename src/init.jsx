import { StrictMode } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import App from './App.jsx'
import LoginPage from './LoginPage.jsx'
import './index.css'

export default async function init(socket) {
  return (
    <StrictMode>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App socket={socket} />} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </BrowserRouter>
    </StrictMode>
  )
}
