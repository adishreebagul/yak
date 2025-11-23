import express from 'express'
import { getUsersForSidebar, getUserStatus, searchUsers, updateProfile, searchContacts } from '../controllers/usercontrollers.js'
import { protectRoute } from '../middleware/authmiddleware.js'
import upload from '../middleware/upload.js'

const router = express.Router()

router.get('/sidebar', protectRoute, getUsersForSidebar)
router.get("/status/:id", protectRoute, getUserStatus);
router.post("/update-profile", protectRoute, upload.single("file"), updateProfile)
router.get("/search", protectRoute, searchUsers);
router.get("/searchUsers", protectRoute, searchContacts);



export default router;