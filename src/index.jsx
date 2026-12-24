import { sentryRootOptions } from './instrument.js'
import { createRoot } from 'react-dom/client'
import { io } from 'socket.io-client'
import init from './init.jsx'

const socket = io()
const app = await init(socket, { persistSession: true })

createRoot(document.getElementById('root'), sentryRootOptions).render(app)
