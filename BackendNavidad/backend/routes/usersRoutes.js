const express = require('express')
const router = express.Router()
const { login, register, data, getFamilia } = require('../controllers/usersControllers')
const protect = require('../middleware/authMiddleware')
const { authLimiter } = require('../middleware/rateLimitMiddleware')

router.post('/login', authLimiter, login)
router.post('/register', authLimiter, register)
router.get('/data', protect, data)
router.get('/familia', protect, getFamilia)

module.exports = router