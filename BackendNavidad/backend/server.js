const path = require('path')
const { styleText } = require('node:util')
const dotenv = require('dotenv')
const connectDB = require('./config/db')
const crearApp = require('./app')

dotenv.config({ path: path.resolve(__dirname, '../.env') })

const requiredEnvVars = ['MONGO_DB', 'JWT_SECRET', 'CODIGO_FAMILIA']
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key])
if (missingEnvVars.length > 0) {
    console.error(
        styleText(
            ['red', 'bold'],
            `Error crítico: faltan variables de entorno obligatorias: ${missingEnvVars.join(', ')}`
        )
    )
    process.exit(1)
}

const port = process.env.PORT || 5000

const iniciarServidor = async () => {
    await connectDB()
    const app = crearApp()
    app.listen(port, () => {
        console.log(styleText(['cyan', 'bold'], `Servidor iniciado en el puerto ${port}`))
    })
}

iniciarServidor()
