const crearMockRes = () => ({
    statusCode: 200,
    body: null,
    status(code) {
        this.statusCode = code
        return this
    },
    json(payload) {
        this.body = payload
        return this
    }
})

const ejecutarHandler = (handler, req, res) =>
    new Promise((resolve) => {
        const next = (err) => resolve({ err, res })
        Promise.resolve(handler(req, res, next))
            .then(() => {
                if (res.body !== null) resolve({ err: null, res })
            })
            .catch((err) => resolve({ err, res }))
    })

module.exports = {
    crearMockRes,
    ejecutarHandler
}
