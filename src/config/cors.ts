import { CorsOptions } from 'cors'

export const corsConfig: CorsOptions = {
    origin: function(origin, callback) {
        // Permite peticiones sin origin (Postman, curl, health checks)
        if (!origin) {
            return callback(null, true)
        }

        const whitelist = [process.env.FRONTEND_URL]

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