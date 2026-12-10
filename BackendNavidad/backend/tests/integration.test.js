const { describe, it, afterEach } = require('node:test')
const assert = require('node:assert/strict')
const http = require('node:http')
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = 'secreto_integracion_muy_largo_1234567890abcdef'

const crearApp = require('../app')
const User = require('../models/usersModel')
const Regalo = require('../models/regalosModel')
const Sorteo = require('../models/sorteoModel')

const app = crearApp()

const hacerPeticion = (method, urlPath, { token, body } = {}) =>
    new Promise((resolve, reject) => {
        const pipe = `\\\\.\\pipe\\santasorteo-test-${process.pid}-${Math.random().toString(36).slice(2)}`
        const server = app.listen(pipe, () => {
            const headers = { 'Content-Type': 'application/json' }
            if (token !== undefined) headers.Authorization = token
            const req = http.request({ socketPath: pipe, path: urlPath, method, headers }, (res) => {
                let raw = ''
                res.on('data', (chunk) => (raw += chunk))
                res.on('end', () => {
                    server.close(() => {
                        let json
                        try {
                            json = raw ? JSON.parse(raw) : null
                        } catch {
                            json = { raw }
                        }
                        resolve({ status: res.statusCode, body: json })
                    })
                })
            })
            req.on('error', (err) => server.close(() => reject(err)))
            if (body !== undefined) req.write(JSON.stringify(body))
            req.end()
        })
    })

const originales = {
    userFindById: User.findById,
    userFind: User.find,
    userCountDocuments: User.countDocuments,
    userFindByIdAndUpdate: User.findByIdAndUpdate,
    userFindOneAndDelete: User.findOneAndDelete,
    regaloFindOneAndUpdate: Regalo.findOneAndUpdate,
    regaloFind: Regalo.find,
    sorteoFindOneAndUpdate: Sorteo.findOneAndUpdate
}

afterEach(() => {
    User.findById = originales.userFindById
    User.find = originales.userFind
    User.countDocuments = originales.userCountDocuments
    User.findByIdAndUpdate = originales.userFindByIdAndUpdate
    User.findOneAndDelete = originales.userFindOneAndDelete
    Regalo.findOneAndUpdate = originales.regaloFindOneAndUpdate
    Regalo.find = originales.regaloFind
    Sorteo.findOneAndUpdate = originales.sorteoFindOneAndUpdate
})

const firmar = (id, opts = {}) =>
    jwt.sign({ id_usuario: id.toString() }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn: '1h',
        ...opts
    })

describe('Integración HTTP (Express + middlewares + rutas + errorHandler)', () => {
    it('rechaza sin token, alg:none, expirado y usuario pendiente de aprobación', async () => {
        const userId = new mongoose.Types.ObjectId()
        const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url')
        const noneToken = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ id_usuario: userId.toString() })}.`

        const r1 = await hacerPeticion('GET', '/api/users/data')
        assert.equal(r1.status, 401)

        const r2 = await hacerPeticion('GET', '/api/users/data', { token: `Bearer ${noneToken}` })
        assert.equal(r2.status, 401)

        const r3 = await hacerPeticion('GET', '/api/users/data', {
            token: `Bearer ${firmar(userId, { expiresIn: -5 })}`
        })
        assert.equal(r3.status, 401)

        User.findById = () => ({
            select: async () => ({
                _id: userId,
                id: userId.toString(),
                name: 'Pendiente',
                esAdmin: false,
                aprobado: false
            })
        })

        const r4 = await hacerPeticion('GET', '/api/users/data', {
            token: `Bearer ${firmar(userId)}`
        })
        assert.equal(r4.status, 403)
        assert.match(r4.body.message, /pendiente de aprobación/i)
    })

    it('errorHandler nunca filtra mensajes internos en errores 500', async () => {
        const adminId = new mongoose.Types.ObjectId()
        User.findById = () => ({
            select: async () => ({
                _id: adminId,
                id: adminId.toString(),
                name: 'Admin',
                esAdmin: true,
                aprobado: true
            })
        })
        Sorteo.findOneAndUpdate = async () => {
            throw new Error('connect ECONNREFUSED 10.0.0.5:27017')
        }

        const r = await hacerPeticion('GET', '/api/sorteo/estado', {
            token: `Bearer ${firmar(adminId)}`
        })
        assert.equal(r.status, 500)
        assert.equal(r.body.message, 'Error interno del servidor')
        assert.equal(r.body.stack, null)
    })

    it('soloAdmin bloquea rutas de sorteo y aprobación a usuarios normales (403)', async () => {
        const userId = new mongoose.Types.ObjectId()
        User.findById = () => ({
            select: async () => ({
                _id: userId,
                id: userId.toString(),
                name: 'Primo',
                esAdmin: false,
                aprobado: true
            })
        })

        const r1 = await hacerPeticion('POST', '/api/sorteo/ejecutar', {
            token: `Bearer ${firmar(userId)}`
        })
        assert.equal(r1.status, 403)

        const r2 = await hacerPeticion('GET', '/api/users/pendientes', {
            token: `Bearer ${firmar(userId)}`
        })
        assert.equal(r2.status, 403)
    })

    it('admin puede aprobar y rechazar cuentas pendientes', async () => {
        const adminId = new mongoose.Types.ObjectId()
        const pendienteId = new mongoose.Types.ObjectId()

        User.findById = () => ({
            select: async () => ({
                _id: adminId,
                id: adminId.toString(),
                name: 'Admin',
                esAdmin: true,
                aprobado: true
            })
        })
        User.findByIdAndUpdate = () => ({
            select: async () => ({
                _id: pendienteId,
                name: 'Tía',
                email: 'tia@familia.com',
                esAdmin: false,
                aprobado: true
            })
        })
        User.findOneAndDelete = async () => ({
            _id: pendienteId,
            name: 'Desconocido'
        })

        const rAprobar = await hacerPeticion('PUT', `/api/users/${pendienteId}/aprobar`, {
            token: `Bearer ${firmar(adminId)}`
        })
        assert.equal(rAprobar.status, 200)
        assert.equal(rAprobar.body.user.aprobado, true)

        const rRechazar = await hacerPeticion('DELETE', `/api/users/${pendienteId}/rechazar`, {
            token: `Bearer ${firmar(adminId)}`
        })
        assert.equal(rRechazar.status, 200)
        assert.equal(rRechazar.body.id, pendienteId.toString())
    })

    it('ejecutarSorteo usa actualización atómica y falla si otro proceso ya sorteó', async () => {
        const adminId = new mongoose.Types.ObjectId()
        const u1 = new mongoose.Types.ObjectId()
        const u2 = new mongoose.Types.ObjectId()

        User.findById = () => ({
            select: async () => ({
                _id: adminId,
                id: adminId.toString(),
                name: 'Admin',
                esAdmin: true,
                aprobado: true
            })
        })
        User.find = () => ({
            select: async () => [{ _id: u1 }, { _id: u2 }]
        })

        let llamadas = 0
        Sorteo.findOneAndUpdate = async (filtro) => {
            llamadas++
            if (llamadas === 1) {
                return { clave: 'principal', estado: 'abierto', exclusiones: [] }
            }
            assert.equal(filtro.estado, 'abierto')
            return null // Simula carrera: otro proceso ya lo sorteó
        }

        const r = await hacerPeticion('POST', '/api/sorteo/ejecutar', {
            token: `Bearer ${firmar(adminId)}`
        })
        assert.equal(r.status, 400)
        assert.match(r.body.message, /ya fue ejecutado/i)
    })

    it('comprarRegalo devuelve 200 si está libre y 400 si ya fue apartado o es propio', async () => {
        const userId = new mongoose.Types.ObjectId()
        const regaloId = new mongoose.Types.ObjectId()

        User.findById = () => ({
            select: async () => ({
                _id: userId,
                id: userId.toString(),
                name: 'Primo',
                esAdmin: false,
                aprobado: true
            })
        })

        Regalo.findOneAndUpdate = () => ({
            select() {
                return this
            },
            populate: async () => ({
                _id: regaloId,
                titulo: 'Libro',
                compradoPor: { _id: userId, name: 'Primo' }
            })
        })

        const rOk = await hacerPeticion('PUT', `/api/regalos/${regaloId}/comprar`, {
            token: `Bearer ${firmar(userId)}`
        })
        assert.equal(rOk.status, 200)

        Regalo.findOneAndUpdate = () => ({
            select() {
                return this
            },
            populate: async () => null
        })

        const rFail = await hacerPeticion('PUT', `/api/regalos/${regaloId}/comprar`, {
            token: `Bearer ${firmar(userId)}`
        })
        assert.equal(rFail.status, 400)
    })
})
