import type { Request, Response } from 'express'
import dotenv from 'dotenv'
dotenv.config()
import Product from '../models/Product'
import cloudinary from '../config/cloudinary'
import { Readable } from 'stream'
import multer from 'multer'

interface RequestWithFile extends Request {
  file?: Express.Multer.File
}

export class ProductController {
    
    static createProduct = async (req: RequestWithFile, res: Response) => {
      try {
        let imageUrl = null
        if (req.file) {
          const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              { folder: 'grocery' },
              (error, result) => {
                if (error) reject(error)
                else resolve(result!)
              }
            )
            Readable.from(req.file!.buffer).pipe(stream)
          })
          imageUrl = result.secure_url
        }

        const body = { ...req.body }

        // ── Limpia ObjectIds vacíos para evitar cast errors ────────────────
        if (!body.category || body.category === '') body.category = null
        if (!body.supplier || body.supplier === '') body.supplier = null
        if (!body.expirationDate || body.expirationDate === '') delete body.expirationDate

        const product = new Product({ ...body, image: imageUrl })
        await product.save()
        res.send('Product Created')
      } catch (error) {
        console.log(error)
        res.status(500).json({ error: 'An error has occurred' })
      }
    }    

    static getProducts = async (req: Request, res: Response) => {
        try {
            const products = await Product.find().populate('category', '_id name').populate('supplier', '_id name')
            res.json(products)
        } catch (error) {
            console.log(error)
        }
    }

    static getProductById = async (req: Request, res: Response) => {
        const { id } = req.params
        try {
            const product = await Product.findById(id).populate('category', '_id name').populate('supplier', '_id name')
            if(!product){
                const error = new Error("Product doesn't exists")
                return res.status(404).json({error: error.message})
            }
            res.json(product)
        } catch (error) {
            console.log(error)
        }
    }

    static updateProduct = async (req: Request, res: Response) => {
      const { productId } = req.params
      try {
        const product = await Product.findById(productId)
        if (!product) {
          return res.status(404).json({ error: "Product doesn't exist" })
        }

        const body = { ...req.body }

        // ── Limpia ObjectIds vacíos ────────────────────────────────────────
        if (!body.category || body.category === '')     body.category = null
        if (!body.supplier || body.supplier === '')     body.supplier = null
        if (!body.expirationDate || body.expirationDate === '') delete body.expirationDate

        if (req.file) {
          // Elimina imagen anterior de Cloudinary
          if (product.image) {
            const publicId = product.image.split('/').pop()?.split('.')[0]
            await cloudinary.uploader.destroy(`grocery/${publicId}`)
          }
          // Sube nueva imagen
          const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              { folder: 'grocery' },
              (error, result) => {
                if (error) reject(error)
                else resolve(result!)
              }
            )
            Readable.from(req.file!.buffer).pipe(stream)
          })
          body.image = result.secure_url
        } else {
          // Conserva la imagen anterior si no se subió una nueva
          body.image = product.image
        }

        await product.updateOne(body)
        res.send('Product updated')
      } catch (error) {
        console.log(error)
        res.status(500).json({ error: 'An error has occurred' })
      }
    }

    static updateProductStock = async (req: Request, res: Response) => {
        const { productId } = req.params
        try {
            const product = await Product.findById(productId)
            if(!product){
                const error = new Error("Product doesn't exists")
                return res.status(404).json({error: error.message})
            }
            product.stock = req.body.stock
            product.save()
            res.send('Stock changed')
        } catch (error) {
            console.log(error)
        }
    }

    static deleteproduct = async (req: Request, res: Response) => {
        const { productId } = req.params
        try {
            const product = await Product.findById(productId)
            if(!product){
                const error = new Error("Product doesn't exists")
                return res.status(404).json({error: error.message})
            }
            if(product.image) { // Eliminar imagen de la nube
            const publicId = product.image.split('/').pop()?.split('.')[0]
            await cloudinary.uploader.destroy(`grocery/${publicId}`)
            }
            await product.deleteOne()
            res.send('Product deleted')
        } catch (error) {
            console.log(error)
        }
    }
}