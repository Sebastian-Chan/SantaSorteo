const express = require('express')
const router = express.Router()
const {
    login,
    register,
    data,
    getFamilia,
    getPendientes,
    aprobarUsuario,
    rechazarUsuario
} = require('../controllers/usersControllers')
const protect = require('../middleware/authMiddleware')
const soloAdmin = require('../middleware/adminMiddleware')
const { authLimiter } = require('../middleware/rateLimitMiddleware')

router.post('/login', authLimiter, login)
router.post('/register', authLimiter, register)
router.get('/data', protect, data)
router.get('/familia', protect, getFamilia)

router.get('/pendientes', protect, soloAdmin, getPendientes)
router.put('/:id/aprobar', protect, soloAdmin, aprobarUsuario)
router.delete('/:id/rechazar', protect, soloAdmin, rechazarUsuario)

module.exports = router
