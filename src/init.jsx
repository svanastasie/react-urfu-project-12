import { StrictMode } from 'react'
import App from './App.jsx'
import './index.css'

export default async function init(socket) {
  return (
    <StrictMode>
      <App socket={socket} />
    </StrictMode>
  )
}
