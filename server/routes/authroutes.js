import express from 'express'
import { signup, login, logout, checkAuth } from '../controllers/authcontrollers.js'
import { protectRoute } from '../middleware/authmiddleware.js'

const router = express.Router()

router.post('/signup', signup)
router.post('/login', login)
router.post("/logout", protectRoute, logout)
router.get("/me", protectRoute, checkAuth);


export default router;