const express = require('express')
const cors = require('cors')
const colors = require('colors') 
const errorHandler = require('./middleware/errorMiddleware')
const dotenv = require('dotenv').config()
const connectDB = require('./config/db')

const port = process.env.PORT || 5000

connectDB()

const app = express()

app.use(cors({
    origin: process.env.FRONTEND_URL || '*'
}))

app.use(express.json()) 
app.use(express.urlencoded({extended:false}))

app.use('/api/regalos', require('./routes/regalosRoutes')) 
app.use('/api/users', require('./routes/usersRoutes'))

app.use(errorHandler)

app.listen(port, ()=> { 
    console.log(`Servidor iniciado en el puerto ${port}`.cyan.bold)
})