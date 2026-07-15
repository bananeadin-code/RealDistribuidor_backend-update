import type { Request, Response } from 'express'
import Supplier from '../models/Supplier'

export class SupplierController {
    static createSupplier = async (req: Request, res: Response) => {
        try {  
            const supplier = new Supplier(req.body)
            await supplier.save()
            res.send('Supplier created')
        } catch (error) {
            console.log(error)
        }
    }

    static getSuppliers = async (req: Request, res: Response) => {
        try {  
            const suppliers = await Supplier.find()
            res.send(suppliers)
        } catch (error) {
            console.log(error)
        }
    }

    static getSupplierById = async (req: Request, res: Response) => {
        const { id } = req.params
        try {  
            const supplier = await Supplier.findById(id)
            res.send(supplier)
        } catch (error) {
            console.log(error)
        }
    }

    static updateSupplier = async (req: Request, res: Response) => {
        const { id } = req.params
        try {  
            const supplier = await Supplier.findById(id)
            if(!supplier) {
                 const error = new Error("Supplier doesn't exists")
                 return res.status(404).json({error: error.message})
            }

            await supplier.updateOne(req.body)
            res.send('Supplier updated')
        } catch (error) {
            console.log(error)
        }
    }

    static deleteSupplier = async (req: Request, res: Response) => {
        const { id } = req.params
        try {  
            const supplier = await Supplier.findById(id)
            if(!supplier) {
                const error = new Error("Supplier doesn't exists")
                return res.status(404).json({error: error.message})
            }
            await supplier.deleteOne()
            res.send('Supplier deleted')
        } catch (error) {
            console.log(error)
        }
    }
}