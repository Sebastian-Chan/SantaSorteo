const path = require('path')
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const colors = require('colors')
const dotenv = require('dotenv')
const errorHandler = require('./middleware/errorMiddleware')
const connectDB = require('./config/db')

dotenv.config({ path: path.resolve(__dirname, '../.env') })

const requiredEnvVars = ['MONGO_DB', 'JWT_SECRET', 'CODIGO_FAMILIA']
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key])
if (missingEnvVars.length > 0) {
    console.error(`Error crítico: faltan variables de entorno obligatorias: ${missingEnvVars.join(', ')}`.red.bold)
    process.exit(1)
}

const port = process.env.PORT || 5000
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'

connectDB()

const app = express()

app.use(helmet())

app.use(cors({
    origin: frontendUrl,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: false, limit: '100kb' }))

app.use('/api/regalos', require('./routes/regalosRoutes')) 
app.use('/api/users', require('./routes/usersRoutes'))

app.use(errorHandler)

app.listen(port, ()=> { 
    console.log(`Servidor iniciado en el puerto ${port}`.cyan.bold)
})