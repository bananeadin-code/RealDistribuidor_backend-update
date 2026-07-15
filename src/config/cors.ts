import { CorsOptions } from 'cors'

export const corsConfig: CorsOptions = {
    origin: function(origin, callback) {
        // Permite peticiones sin origin (Postman, curl, health checks)
        if (!origin) {
            return callback(null, true)
        }

        const whitelist = [process.env.FRONTEND_URL]

        console.log('--- CORS DEBUG ---')
        console.log('Origin recibido:', JSON.stringify(origin))
        console.log('Whitelist:', JSON.stringify(whitelist))
        console.log('FRONTEND_URL raw:', JSON.stringify(process.env.FRONTEND_URL))
        console.log('Coincide?:', whitelist.includes(origin))

        // Acepta cualquier preview deploy de tu proyecto en Vercel
        const isVercelPreview = /^https:\/\/real-distribuidor-frontend-[a-z0-9]+-bananeadin-codes-projects\.vercel\.app$/.test(origin)

        if (process.argv[2] === '--api') {
            whitelist.push(undefined)
        }

        if (whitelist.includes(origin) || isVercelPreview) {
            callback(null, true)
        } else {
            callback(new Error('Error de CORS'))
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}