const express = require('express')
const router = express.Router()
const {
    getMisRegalos,
    getRegalosUsuario,
    getMisCompras,
    createRegalo,
    updateRegalo,
    deleteRegalo,
    comprarRegalo,
    liberarRegalo
} = require('../controllers/regalosControllers')
const protect = require('../middleware/authMiddleware')

router.get('/mios', protect, getMisRegalos)
router.get('/mis-compras', protect, getMisCompras)
router.get('/usuario/:userId', protect, getRegalosUsuario)

router.post('/', protect, createRegalo)
router.put('/:id', protect, updateRegalo)
router.delete('/:id', protect, deleteRegalo)

router.put('/:id/comprar', protect, comprarRegalo)
router.put('/:id/liberar', protect, liberarRegalo)

module.exports = router