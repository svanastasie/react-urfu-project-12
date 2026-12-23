import { StrictMode } from 'react'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'
import './index.css'

export default async function init(socket) {
  return (
    <StrictMode>
      <BrowserRouter>
        <App socket={socket} />
      </BrowserRouter>
    </StrictMode>
  )
}
