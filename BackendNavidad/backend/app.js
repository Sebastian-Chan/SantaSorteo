const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const errorHandler = require('./middleware/errorMiddleware')
const { apiLimiter } = require('./middleware/rateLimitMiddleware')

const crearApp = () => {
    const app = express()

    const trustProxyRaw = process.env.TRUST_PROXY
    if (trustProxyRaw && trustProxyRaw !== 'false' && trustProxyRaw !== '0') {
        const hops = Number(trustProxyRaw)
        app.set('trust proxy', Number.isInteger(hops) && hops > 0 ? hops : 1)
    }

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'

    app.use(helmet())

    app.use(
        cors({
            origin: frontendUrl,
            methods: ['GET', 'POST', 'PUT', 'DELETE'],
            allowedHeaders: ['Content-Type', 'Authorization']
        })
    )

    app.use(express.json({ limit: '100kb' }))

    if (process.env.NODE_ENV !== 'test') {
        app.use('/api', apiLimiter)
    }

    app.use('/api/regalos', require('./routes/regalosRoutes'))
    app.use('/api/users', require('./routes/usersRoutes'))
    app.use('/api/sorteo', require('./routes/sorteoRoutes'))

    app.use(errorHandler)

    return app
}

module.exports = crearApp
