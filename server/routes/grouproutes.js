import express from 'express'
import { protectRoute } from '../middleware/authmiddleware.js'
import upload from '../middleware/upload.js'
import { createGroup, getGroupMembers, getGroupMessages, getGroupsOfUser, updateGroupProfile } from '../controllers/groupcontrollers.js'


const router = express.Router()

router.post('/create', protectRoute, createGroup)
router.get('/user', protectRoute, getGroupsOfUser)
router.get('/messages/:id', protectRoute, getGroupMessages)
router.get('/members/:id', protectRoute, getGroupMembers)
router.post('/update-group/:id', protectRoute, upload.single("file"), updateGroupProfile);


export default router;