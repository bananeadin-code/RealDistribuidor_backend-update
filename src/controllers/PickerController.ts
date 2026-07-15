import { Request, Response } from 'express'
import Picker from '../models/Pickers'
import Order  from '../models/Order'

export class PickerController {

  // ── ADMIN: CRUD de pickers ──────────────────────────────────────────────────
  static getPickers = async (req: Request, res: Response) => {
    try {
      const pickers = await Picker.aggregate([
        {
          $lookup: {
            from:         'orders',
            localField:   '_id',
            foreignField: 'picker',
            as:           'orders',
          },
        },
        {
          $addFields: {
            dispatchedCount: {
              $size: {
                $filter: {
                  input: '$orders',
                  cond:  { $eq: ['$$this.status', 'completed'] },
                },
              },
            },
          },
        },
        { $project: { orders: 0 } },
        { $sort: { name: 1 } },
      ])
      res.json(pickers)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  static createPicker = async (req: Request, res: Response) => {
    try {
      const picker = new Picker(req.body)
      await picker.save()
      res.status(201).json(picker)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  static updatePicker = async (req: Request, res: Response) => {
    try {
      const picker = await Picker.findByIdAndUpdate(req.params.id, req.body, { new: true })
      if (!picker) return res.status(404).json({ error: 'Not found' })
      res.json(picker)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  static deletePicker = async (req: Request, res: Response) => {
    try {
      await Picker.findByIdAndDelete(req.params.id)
      res.json({ message: 'Picker deleted' })
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  static regenerateCode = async (req: Request, res: Response) => {
    try {
      const code = Math.floor(100000 + Math.random() * 900000).toString()
      const picker = await Picker.findByIdAndUpdate(req.params.id, { accessCode: code }, { new: true })
      if (!picker) return res.status(404).json({ error: 'Not found' })
      res.json({ accessCode: picker.accessCode })
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  // ── PICKER PORTAL ───────────────────────────────────────────────────────────
  static pickerLogin = async (req: Request, res: Response) => {
    try {
      const { accessCode } = req.body
      const picker = await Picker.findOne({ accessCode })
      if (!picker) return res.status(401).json({ error: 'Invalid access code' })
      res.json(picker)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  // Órdenes disponibles para tomar (pending, sin picker asignado)
  static getAvailableOrders = async (req: Request, res: Response) => {
    try {
      const orders = await Order.find({ status: 'pending', picker: null })
        .populate('customer', '_id name')
        .sort({ createdAt: 1 })   // más viejas primero
      res.json(orders)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  // Órdenes asignadas a un picker específico
  static getMyOrders = async (req: Request, res: Response) => {
    try {
      const orders = await Order.find({ status: 'pending', picker: req.params.pickerId })
        .populate('customer', '_id name')
        .sort({ createdAt: 1 })
      res.json(orders)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  // Picker toma una orden (se le asigna)
  static claimOrder = async (req: Request, res: Response) => {
    try {
      const { pickerId, pickerName } = req.body
      const order = await Order.findById(req.params.orderId)
      if (!order) return res.status(404).json({ error: 'Order not found' })
      if (order.picker) return res.status(400).json({ error: 'Order already claimed' })

      order.picker     = pickerId
      order.pickerName = pickerName
      await order.save()
      res.json(order)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }

  // Picker libera la orden (vuelve al pool)
  static releaseOrder = async (req: Request, res: Response) => {
    try {
      const order = await Order.findById(req.params.orderId)
      if (!order) return res.status(404).json({ error: 'Order not found' })

      order.picker     = null
      order.pickerName = ''
      await order.save()
      res.json(order)
    } catch (error) {
      res.status(500).json({ error: 'An error has occurred' })
    }
  }
}