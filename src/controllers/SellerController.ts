import { Request, Response } from 'express'
import Seller   from '../models/Seller'
import Customer from '../models/Customer'
import Order    from '../models/Order'

export class SellerController {

  // ── ADMIN: CRUD de vendedores ───────────────────────────────────────────────
  static getSellers = async (req: Request, res: Response) => {
    try {
      const sellers = await Seller.aggregate([
        {
          $lookup: {
            from:         'customers',
            localField:   '_id',
            foreignField: 'salesperson',
            as:           'customers',
          },
        },
        {
          $lookup: {
            from:         'orders',
            localField:   '_id',
            foreignField: 'seller',
            as:           'orders',
          },
        },
        {
          $addFields: {
            customerCount: { $size: '$customers' },
            orderCount:    { $size: '$orders' },
          },
        },
        { $project: { customers: 0, orders: 0 } },
        { $sort: { sellerNumber: 1 } },
      ])
      res.json(sellers)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  static createSeller = async (req: Request, res: Response) => {
    try {
      const last = await Seller.findOne().sort({ sellerNumber: -1 }).select('sellerNumber')
      const nextNumber = (last?.sellerNumber ?? 0) + 1

      const seller = new Seller({ name: req.body.name, sellerNumber: nextNumber })
      await seller.save()
      res.status(201).json(seller)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  static updateSeller = async (req: Request, res: Response) => {
    try {
      const seller = await Seller.findByIdAndUpdate(
        req.params.id, { name: req.body.name }, { new: true }
      )
      if (!seller) return res.status(404).json({ error: 'Not found' })
      res.json(seller)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  static deleteSeller = async (req: Request, res: Response) => {
    try {
      await Seller.findByIdAndDelete(req.params.id)
      res.json({ message: 'Seller deleted' })
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  static regenerateCode = async (req: Request, res: Response) => {
    try {
      const code = Math.floor(100000 + Math.random() * 900000).toString()
      const seller = await Seller.findByIdAndUpdate(req.params.id, { accessCode: code }, { new: true })
      if (!seller) return res.status(404).json({ error: 'Not found' })
      res.json({ accessCode: seller.accessCode })
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  // ── SELLER PORTAL ────────────────────────────────────────────────────────────
  static sellerLogin = async (req: Request, res: Response) => {
    try {
      const { accessCode } = req.body
      const seller = await Seller.findOne({ accessCode })
      if (!seller) return res.status(401).json({ error: 'Invalid access code' })
      res.json(seller)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  // Clientes asignados a este vendedor
  static getMyCustomers = async (req: Request, res: Response) => {
    try {
      const customers = await Customer.find({ salesperson: req.params.sellerId })
        .populate('region', '_id regionName regionCode deliveryFee')
        .sort({ name: 1 })
      res.json(customers)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  // Historial de órdenes registradas por este vendedor
  static getMyOrders = async (req: Request, res: Response) => {
    try {
      const orders = await Order.find({ seller: req.params.sellerId })
        .populate('customer', '_id name')
        .sort({ createdAt: -1 })
      res.json(orders)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }
}
