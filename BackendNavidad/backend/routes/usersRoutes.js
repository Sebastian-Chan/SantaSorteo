const express = require('express')
const router = express.Router()
const { login, register, data, getFamilia } = require('../controllers/usersControllers')
const protect = require('../middleware/authMiddleware')

router.post('/login', login)
router.post('/register', register)
router.get('/data', protect, data)
router.get('/familia', protect, getFamilia)

module.exports = router