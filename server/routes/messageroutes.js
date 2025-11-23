import express from 'express'
import { getMessages } from '../controllers/messagecontrollers.js'
import { protectRoute } from '../middleware/authmiddleware.js'

const router = express.Router()

// router.post('/send/:id', protectRoute, sendMessage)
router.get('/:id', protectRoute, getMessages)


export default router;