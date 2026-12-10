const mongoose = require('mongoose')
const { styleText } = require('node:util')

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_DB)
        console.log(styleText(['green', 'underline'], `MongoDB connected: ${conn.connection.host}`))
    } catch (error) {
        console.error(error)
        process.exit(1)
    }
}

module.exports = connectDB
