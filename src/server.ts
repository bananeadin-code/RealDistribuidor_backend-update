import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import { connectDB } from './config/db'
import { corsConfig } from './config/cors'
import productRoutes from './routes/productRoutes'
import adminRoutes from './routes/adminRoutes'
import orderRoutes from './routes/orderRoutes'
import regionRouter from './routes/regionRoutes'
import categoryRouter from './routes/categoryRoutes'
import supplierRouter from './routes/supplierRoutes'
import purchaseRoutes from './routes/poRoutes'
import customerRoutes from './routes/customerRoutes'
import pickerRoutes from './routes/pickerRoutes'
import sellerRoutes from './routes/sellerRoutes'

dotenv.config()
connectDB()

const app = express()
app.use(cors(corsConfig))

// Leer datos de formularios
app.use(express.json())

// Routes
app.use('/api/categories', categoryRouter)
app.use('/api/products', productRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/sales', orderRoutes)
app.use('/api/regions', regionRouter)
app.use('/api/suppliers', supplierRouter)
app.use('/api/purchase-orders', purchaseRoutes)
app.use('/api/customers', customerRoutes)
app.use('/api/pickers', pickerRoutes)
app.use('/api/sellers', sellerRoutes)


export default app