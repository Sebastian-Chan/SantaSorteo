const path = require('path')
const dotenv = require('dotenv')
const mongoose = require('mongoose')
const User = require('../models/usersModel')

dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const main = async () => {
    const args = process.argv.slice(2)
    const revocar = args.includes('--revoke')
    const emailArg = args.find((a) => !a.startsWith('--'))

    if (!emailArg) {
        console.error('Uso: npm run set-admin -- <correo@ejemplo.com> [--revoke]')
        process.exit(1)
    }

    if (!process.env.MONGO_DB) {
        console.error('Error: MONGO_DB no está configurado en .env')
        process.exit(1)
    }

    const email = emailArg.toLowerCase().trim()

    try {
        await mongoose.connect(process.env.MONGO_DB)
        const update = revocar ? { esAdmin: false } : { esAdmin: true, aprobado: true }
        const user = await User.findOneAndUpdate({ email }, { $set: update }, { new: true }).select(
            '_id name email esAdmin aprobado'
        )

        if (!user) {
            console.error(`No se encontró ningún usuario registrado con el correo: ${email}`)
            process.exit(1)
        }

        console.log(
            revocar
                ? `Permisos de administrador revocados para ${user.name} (${user.email}).`
                : `Usuario ${user.name} (${user.email}) promovido a administrador y aprobado.`
        )
    } finally {
        await mongoose.disconnect()
    }
}

main().catch((err) => {
    console.error('Error ejecutando setAdmin:', err.message)
    process.exit(1)
})
