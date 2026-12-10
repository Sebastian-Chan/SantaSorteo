const { describe, it, afterEach } = require('node:test')
const assert = require('node:assert/strict')
const bcrypt = require('bcrypt')
const User = require('../models/usersModel')
const { register, login } = require('../controllers/usersControllers')
const { crearMockRes, ejecutarHandler } = require('./helpers')

const envOriginal = {
    CODIGO_FAMILIA: process.env.CODIGO_FAMILIA,
    JWT_SECRET: process.env.JWT_SECRET
}
const userOriginales = {
    findOne: User.findOne,
    create: User.create
}

afterEach(() => {
    process.env.CODIGO_FAMILIA = envOriginal.CODIGO_FAMILIA
    process.env.JWT_SECRET = envOriginal.JWT_SECRET
    User.findOne = userOriginales.findOne
    User.create = userOriginales.create
})

describe('Seguridad de Usuarios y Autenticación', () => {
    it('rechaza contraseñas menores a 8 caracteres en registro', async () => {
        process.env.CODIGO_FAMILIA = 'ClaveSecreta'
        const res = crearMockRes()
        const { err } = await ejecutarHandler(
            register,
            {
                body: {
                    name: 'Ana',
                    email: 'ana@ejemplo.com',
                    password: '1234567',
                    codigoFamilia: 'ClaveSecreta'
                }
            },
            res
        )
        assert.ok(err)
        assert.equal(err.status, 400)
        assert.match(err.message, /al menos 8 caracteres/i)
    })

    it('rechaza contraseñas mayores a 72 bytes en registro', async () => {
        process.env.CODIGO_FAMILIA = 'ClaveSecreta'
        const res = crearMockRes()
        const { err } = await ejecutarHandler(
            register,
            {
                body: {
                    name: 'Ana',
                    email: 'ana@ejemplo.com',
                    password: 'a'.repeat(73),
                    codigoFamilia: 'ClaveSecreta'
                }
            },
            res
        )
        assert.ok(err)
        assert.equal(err.status, 400)
        assert.match(err.message, /72 bytes/i)
    })

    it('fail-closed: rechaza registro si CODIGO_FAMILIA no está configurado', async () => {
        delete process.env.CODIGO_FAMILIA
        const res = crearMockRes()
        const { err } = await ejecutarHandler(
            register,
            {
                body: {
                    name: 'Ana',
                    email: 'ana@ejemplo.com',
                    password: 'password123',
                    codigoFamilia: ''
                }
            },
            res
        )
        assert.ok(err)
        assert.equal(err.status, 401)
    })

    it('rechaza payloads malformados (objetos NoSQL) en login sin crash 500', async () => {
        const res = crearMockRes()
        const { err } = await ejecutarHandler(
            login,
            { body: { email: { $ne: null }, password: 'password123' } },
            res
        )
        assert.ok(err)
        assert.equal(err.status, 400)
    })

    it('registro crea cuentas no-admin pendientes de aprobación y sin token', async () => {
        process.env.CODIGO_FAMILIA = 'FamiliaTest'

        User.findOne = async () => null
        User.create = async (doc) => ({
            id: '507f1f77bcf86cd799439011',
            ...doc
        })

        const res = crearMockRes()
        const out = await ejecutarHandler(
            register,
            {
                body: {
                    name: 'Primo',
                    email: 'primo@familia.com',
                    password: 'clave segura',
                    codigoFamilia: 'FamiliaTest'
                }
            },
            res
        )
        assert.equal(out.err, null)
        assert.equal(res.statusCode, 201)
        assert.equal(res.body.esAdmin, false)
        assert.equal(res.body.aprobado, false)
        assert.equal(res.body.pendienteAprobacion, true)
        assert.equal('token' in res.body, false)
    })

    it('login bloquea con 403 a cuentas pendientes de aprobación y permite a aprobadas', async () => {
        process.env.JWT_SECRET = 'secreto_de_prueba_muy_largo_para_jwt_1234567890'
        const hash = await bcrypt.hash('clave segura', 4)

        User.findOne = async () => ({
            id: '507f1f77bcf86cd799439011',
            name: 'Pendiente',
            email: 'pendiente@familia.com',
            password: hash,
            esAdmin: false,
            aprobado: false
        })

        const resPend = crearMockRes()
        const outPend = await ejecutarHandler(
            login,
            { body: { email: 'pendiente@familia.com', password: 'clave segura' } },
            resPend
        )
        assert.ok(outPend.err)
        assert.equal(outPend.err.status, 403)
        assert.match(outPend.err.message, /pendiente de aprobación/i)

        User.findOne = async () => ({
            id: '507f1f77bcf86cd799439011',
            name: 'Aprobado',
            email: 'aprobado@familia.com',
            password: hash,
            esAdmin: false,
            aprobado: true
        })

        const resOk = crearMockRes()
        const outOk = await ejecutarHandler(
            login,
            { body: { email: 'aprobado@familia.com', password: 'clave segura' } },
            resOk
        )
        assert.equal(outOk.err, null)
        assert.equal(resOk.statusCode, 200)
        assert.ok(resOk.body.token)
    })
})
