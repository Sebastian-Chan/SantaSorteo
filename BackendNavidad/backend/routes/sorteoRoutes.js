const express = require('express')
const router = express.Router()
const {
    getEstadoSorteo,
    getMiAsignacion,
    actualizarConfigSorteo,
    ejecutarSorteo,
    reiniciarSorteo
} = require('../controllers/sorteoControllers')
const protect = require('../middleware/authMiddleware')
const soloAdmin = require('../middleware/adminMiddleware')

router.get('/estado', protect, getEstadoSorteo)
router.get('/mi-asignacion', protect, getMiAsignacion)

router.put('/config', protect, soloAdmin, actualizarConfigSorteo)
router.post('/ejecutar', protect, soloAdmin, ejecutarSorteo)
router.post('/reiniciar', protect, soloAdmin, reiniciarSorteo)

module.exports = router
