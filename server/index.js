import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'
import authRoutes from './routes/authroutes.js'
import userRoutes from './routes/userroutes.js'
import messageRoutes from './routes/messageroutes.js'
import groupRoutes from './routes/grouproutes.js'
import uploadRoutes from './routes/uploadroutes.js'
import { app, server } from './socket.js'

dotenv.config()

const port = process.env.PORT || 5000


app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}))


app.use(express.json())
app.use(cookieParser())

app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/groups', groupRoutes)
app.use('/api/media', uploadRoutes)



server.listen(port, ()=>{
    console.log(`Server running on http://localhost:${port}`)
})