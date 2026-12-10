const { describe, it, afterEach } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const Regalo = require('../models/regalosModel')
const {
    getRegalosUsuario,
    createRegalo,
    updateRegalo,
    deleteRegalo,
    liberarRegalo,
    crearPreguntaAnonima,
    responderPregunta
} = require('../controllers/regalosControllers')
const { MAX_REGALOS_POR_USUARIO, MAX_PREGUNTAS_POR_REGALO } = require('../utils/constants')
const { crearMockRes, ejecutarHandler } = require('./helpers')

const originales = {
    find: Regalo.find,
    create: Regalo.create,
    findById: Regalo.findById,
    findOneAndUpdate: Regalo.findOneAndUpdate,
    countDocuments: Regalo.countDocuments
}

afterEach(() => {
    Regalo.find = originales.find
    Regalo.create = originales.create
    Regalo.findById = originales.findById
    Regalo.findOneAndUpdate = originales.findOneAndUpdate
    Regalo.countDocuments = originales.countDocuments
})

describe('Seguridad y reglas de negocio de Regalos', () => {
    it('anti-spoiler: bloquea bypass con userId propio en MAYÚSCULAS', async () => {
        const miId = new mongoose.Types.ObjectId()
        let selectUsado = ''
        let populateLlamado = false

        Regalo.find = () => ({
            select(campos) {
                selectUsado = campos
                return this
            },
            populate() {
                populateLlamado = true
                return this
            },
            sort() {
                return Promise.resolve([{ _id: 'r1', titulo: 'Consola', prioridad: 4 }])
            }
        })

        const req = {
            params: { userId: miId.toString().toUpperCase() },
            user: { _id: miId, id: miId.toString() }
        }
        const res = crearMockRes()

        const { err } = await ejecutarHandler(getRegalosUsuario, req, res)
        assert.equal(err, null)
        assert.equal(res.statusCode, 200)
        assert.equal(selectUsado, '-compradoPor -archivado')
        assert.equal(populateLlamado, false)
    })

    it('anti-XSS: rechaza enlaces con javascript: y data:', async () => {
        const miId = new mongoose.Types.ObjectId()

        for (const enlaceMalicioso of ['javascript:alert(1)', 'data:text/html,<script>1</script>']) {
            const req = {
                user: { _id: miId, id: miId.toString() },
                body: { titulo: 'Regalo', enlace: enlaceMalicioso }
            }
            const res = crearMockRes()
            const { err } = await ejecutarHandler(createRegalo, req, res)
            assert.ok(err, `Debió rechazar ${enlaceMalicioso}`)
            assert.equal(err.status, 400)
            assert.match(err.message, /http:\/\/ o https:\/\//i)
        }
    })

    it('prioridad 1-4: acepta prioridad 4 y rechaza valores fuera de rango', async () => {
        const miId = new mongoose.Types.ObjectId()

        Regalo.countDocuments = async () => 0
        Regalo.create = async (doc) => ({
            ...doc,
            _id: new mongoose.Types.ObjectId(),
            preguntas: [],
            createdAt: new Date(),
            updatedAt: new Date()
        })

        const reqOk = {
            user: { _id: miId, id: miId.toString() },
            body: { titulo: 'Audífonos', prioridad: 4, enlace: 'https://ejemplo.com/item' }
        }
        const resOk = crearMockRes()
        const outOk = await ejecutarHandler(createRegalo, reqOk, resOk)
        assert.equal(outOk.err, null)
        assert.equal(resOk.statusCode, 201)
        assert.equal(resOk.body.prioridad, 4)

        const reqBad = {
            user: { _id: miId, id: miId.toString() },
            body: { titulo: 'Audífonos', prioridad: 5 }
        }
        const resBad = crearMockRes()
        const outBad = await ejecutarHandler(createRegalo, reqBad, resBad)
        assert.ok(outBad.err)
        assert.equal(outBad.err.status, 400)
    })

    it(`límite de regalos: impide crear más de ${MAX_REGALOS_POR_USUARIO} regalos`, async () => {
        const miId = new mongoose.Types.ObjectId()
        Regalo.countDocuments = async () => MAX_REGALOS_POR_USUARIO

        const res = crearMockRes()
        const { err } = await ejecutarHandler(
            createRegalo,
            { user: { _id: miId, id: miId.toString() }, body: { titulo: 'Regalo extra' } },
            res
        )
        assert.ok(err)
        assert.equal(err.status, 400)
        assert.match(err.message, /límite máximo/i)
    })

    it('autorización: devuelve 403 al intentar editar un regalo ajeno', async () => {
        const duenoId = new mongoose.Types.ObjectId()
        const otroId = new mongoose.Types.ObjectId()
        const regaloId = new mongoose.Types.ObjectId()

        Regalo.findById = async () => ({
            _id: regaloId,
            user: duenoId,
            archivado: false
        })

        const res = crearMockRes()
        const { err } = await ejecutarHandler(
            updateRegalo,
            {
                params: { id: regaloId.toString() },
                user: { _id: otroId, id: otroId.toString() },
                body: { titulo: 'Intento' }
            },
            res
        )
        assert.ok(err)
        assert.equal(err.status, 403)
    })

    it('borrado lógico silencioso si ya fue comprado y eliminación física al liberar', async () => {
        const duenoId = new mongoose.Types.ObjectId()
        const compradorId = new mongoose.Types.ObjectId()
        const regaloId = new mongoose.Types.ObjectId()

        let guardado = false
        let borradoFisico = false

        const mockRegalo = {
            _id: regaloId,
            user: duenoId,
            compradoPor: compradorId,
            archivado: false,
            async save() {
                guardado = true
                return this
            },
            async deleteOne() {
                borradoFisico = true
            }
        }

        Regalo.findById = async () => mockRegalo

        const reqDel = {
            params: { id: regaloId.toString() },
            user: { _id: duenoId, id: duenoId.toString() }
        }
        const resDel = crearMockRes()
        const outDel = await ejecutarHandler(deleteRegalo, reqDel, resDel)
        assert.equal(outDel.err, null)
        assert.equal(mockRegalo.archivado, true)
        assert.equal(guardado, true)
        assert.equal(borradoFisico, false)

        Regalo.findOneAndUpdate = async () => {
            mockRegalo.compradoPor = null
            return mockRegalo
        }

        const reqLib = {
            params: { id: regaloId.toString() },
            user: { _id: compradorId, id: compradorId.toString() }
        }
        const resLib = crearMockRes()
        const outLib = await ejecutarHandler(liberarRegalo, reqLib, resLib)
        assert.equal(outLib.err, null)
        assert.equal(borradoFisico, true)
        assert.equal(resLib.body.eliminado, true)
    })

    it(`preguntas anónimas: impide preguntar en regalo propio, respeta tope de ${MAX_PREGUNTAS_POR_REGALO} y nunca expone autor`, async () => {
        const duenoId = new mongoose.Types.ObjectId()
        const familiarId = new mongoose.Types.ObjectId()
        const regaloId = new mongoose.Types.ObjectId()
        const preguntaId = new mongoose.Types.ObjectId()

        const preguntas = []
        preguntas.id = (id) => preguntas.find((p) => p._id.toString() === id.toString())

        const mockRegalo = {
            _id: regaloId,
            user: duenoId,
            archivado: false,
            preguntas,
            async save() {
                const ultima = this.preguntas[this.preguntas.length - 1]
                if (ultima && !ultima._id) {
                    ultima._id = preguntaId
                    ultima.respuesta = ''
                    ultima.creadaEn = new Date()
                    ultima.respondidaEn = null
                }
                return this
            }
        }

        Regalo.findById = async () => mockRegalo

        // Dueño no puede preguntarse a sí mismo
        const resPropio = crearMockRes()
        const outPropio = await ejecutarHandler(
            crearPreguntaAnonima,
            { params: { id: regaloId.toString() }, user: { _id: duenoId }, body: { texto: '¿Talla?' } },
            resPropio
        )
        assert.ok(outPropio.err)
        assert.equal(outPropio.err.status, 400)

        // Familiar pregunta y la respuesta NO contiene autor
        const resFam = crearMockRes()
        const outFam = await ejecutarHandler(
            crearPreguntaAnonima,
            {
                params: { id: regaloId.toString() },
                user: { _id: familiarId },
                body: { texto: '¿Qué talla eres?' }
            },
            resFam
        )
        assert.equal(outFam.err, null)
        assert.equal(resFam.statusCode, 201)
        assert.equal('autor' in resFam.body, false)

        // Dueño responde y tampoco se expone autor
        const resResp = crearMockRes()
        const outResp = await ejecutarHandler(
            responderPregunta,
            {
                params: { id: regaloId.toString(), preguntaId: preguntaId.toString() },
                user: { _id: duenoId },
                body: { respuesta: 'Talla M' }
            },
            resResp
        )
        assert.equal(outResp.err, null)
        assert.equal(resResp.statusCode, 200)
        assert.equal(resResp.body.respuesta, 'Talla M')
        assert.equal('autor' in resResp.body, false)

        // Límite máximo de preguntas
        while (preguntas.length < MAX_PREGUNTAS_POR_REGALO) {
            preguntas.push({ _id: new mongoose.Types.ObjectId(), texto: 'otra' })
        }
        const resTope = crearMockRes()
        const outTope = await ejecutarHandler(
            crearPreguntaAnonima,
            {
                params: { id: regaloId.toString() },
                user: { _id: familiarId },
                body: { texto: 'Una más' }
            },
            resTope
        )
        assert.ok(outTope.err)
        assert.equal(outTope.err.status, 400)
        assert.match(outTope.err.message, /máximo/i)
    })
})
