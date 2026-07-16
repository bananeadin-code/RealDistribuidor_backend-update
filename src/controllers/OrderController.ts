import type { Request, Response } from 'express'
import Product from '../models/Product'
import Order from '../models/Order'

export class SaleController {

    static createSale = async (req: Request, res: Response) => {
      try {
        const { customer, items, paymentMethod, notes, total, subtotal, seller, sellerName } = req.body

        const sale = new Order({
          customer: customer || null,
          items,
          subtotal,
          total,
          paymentMethod,
          notes,
          status: 'pending',
          source: seller ? 'seller' : 'admin',
          seller:     seller ?? null,
          sellerName: seller ? sellerName : '',
        })
        await sale.save()
        res.status(201).json(sale)
      } catch (error) {
        console.log(error)
        res.status(500).json({ error: 'An error has occurred' })
      }
    }

    static getCompletedSales = async (req: Request, res: Response) => {
      try {
        const salesCompleted = await Order.find({status: "completed"})
        res.json(salesCompleted)
      } catch (error) {
        console.log(error)
        res.status(500).json({ error: 'An error has occurred' })
      }
    }
    
    // PATCH /api/orders/:id/status
    static updateSaleStatus = async (req: Request, res: Response) => {
      const newStatus = req.body.status
      try {

        const sale = await Order.findById(req.params.id)
        
        if (!sale) return res.status(404).json({ error: 'Sale not found' })

        // Solo descuenta stock aquí para ventas directas (pending -> completed, sin picker).
        // Las que pasan por fulfillOrder ya descontaron stock con la cantidad realmente surtida.
        if (newStatus === "completed" && sale.status === "pending") {
          await Promise.all(
                sale.items.map((item: any) =>
                  Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
            )
          )
        }

        if (newStatus === 'refunded' && sale.status === 'completed') {
          await Promise.all(
            sale.items.map(item =>
              Product.findByIdAndUpdate(
                item.product,
                { $inc: { stock: item.quantity } }   // suma de vuelta
              )
            )
          )
        }

        await sale.updateOne({status: newStatus})
        res.json(sale)
      } catch (error) {
        res.status(500).json({ error: 'An error has occurred' })
      }
    }

    // PATCH /api/sales/:id/notes — editable en cualquier status (ej. agregar info de delivery)
    static updateSaleNotes = async (req: Request, res: Response) => {
      try {
        const { notes, deliveryExtraAmount } = req.body

        const sale = await Order.findById(req.params.id)
        if (!sale) return res.status(404).json({ error: 'Sale not found' })

        sale.notes = notes ?? ''

        if (deliveryExtraAmount !== undefined) {
          const oldExtra = sale.deliveryExtraAmount ?? 0
          const newExtra = parseFloat((Number(deliveryExtraAmount) || 0).toFixed(2))
          sale.total = parseFloat((sale.total - oldExtra + newExtra).toFixed(2))
          sale.deliveryExtraAmount = newExtra
        }

        await sale.save()
        res.json(sale)
      } catch (error) {
        res.status(500).json({ error: 'An error has occurred' })
      }
    }

    // POST /api/orders/shop — siempre 'pending', no requiere JWT
    static createShopOrder = async (req: Request, res: Response) => {
      try {
        const { customer, items, paymentMethod, notes, total, subtotal } = req.body

        const order = new Order({
          customer: customer || null,
          items, subtotal, total, paymentMethod, notes,
          status: 'pending',
          source: 'shop'
        })
        await order.save()
        res.status(201).json(order)
      } catch (error) {
        res.status(500).json({ error: 'An error has occurred' })
      }
    }

    static fulfillOrder = async (req: Request, res: Response) => {
  try {
    // body: { items: [{ product, pickedQuantity }], pickerId, pickerName }
    const { items: pickedItems, pickerId, pickerName } = req.body
    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ error: 'Order not found' })
    if (order.status !== 'pending') {
      return res.status(400).json({ error: 'Order already processed' })
    }

    let newTotal      = 0
    let newSubtotal   = 0
    let newTotalWeight = 0

    // Actualiza cada item con la cantidad real surtida
    order.items = order.items.map(item => {
      const picked = pickedItems.find(
        (p: any) => String(p.product) === String(item.product)
      )
      const pickedQty = picked ? Number(picked.pickedQuantity) : 0

      const lineTotal  = parseFloat((pickedQty * item.unitPrice).toFixed(2))
      const lineWeight = parseFloat((pickedQty * (item.weightPerPiece ?? 0)).toFixed(4))

      newTotal       += lineTotal
      newSubtotal    += lineTotal
      newTotalWeight += lineWeight

      item.pickedQuantity = pickedQty
      item.total          = lineTotal
      item.itemWeight     = lineWeight
      return item
    })

    // Descuenta stock SOLO de lo realmente surtido
    await Promise.all(
      order.items.map(item =>
        Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -(item.pickedQuantity ?? 0) },
        })
      )
    )

    order.total       = parseFloat(newTotal.toFixed(2))
    order.subtotal    = parseFloat(newSubtotal.toFixed(2))
    order.totalWeight = parseFloat(newTotalWeight.toFixed(4))
    order.status      = 'fulfilled'
    order.picker      = pickerId
    order.pickerName  = pickerName
    order.pickedAt    = new Date()
    await order.save()

    res.json(order)
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'An error has occurred' })
  }
}

// NUEVO: borrar los 30 registros más viejos de ventas (completed/refunded)
// DELETE /api/orders/cleanup-old
static cleanupOldSales = async (req: Request, res: Response) => {
  try {
    const oldOrders = await Order.find({ status: { $in: ['completed', 'refunded', 'cancelled'] } })
      .sort({ createdAt: 1 })
      .limit(30)
      .select('_id')

    const ids = oldOrders.map(o => o._id)
    await Order.deleteMany({ _id: { $in: ids } })
    res.json({ deleted: ids.length })
  } catch (error) {
    res.status(500).json({ error: 'An error has occurred' })
  }
}

// MODIFICA getSales — solo completadas y reembolsadas (las pending van al otro módulo)
static getSales = async (req: Request, res: Response) => {
  try {
    const sales = await Order.find({ status: { $in: ['fulfilled', 'completed', 'refunded', 'cancelled'] } })
      .populate('customer', '_id name')
      .sort({ createdAt: -1 })
    res.json(sales)
  } catch (error) {
    res.status(500).json({ error: 'An error has occurred' })
  }
}

// NUEVO: órdenes pendientes (para el módulo del admin)
// GET /api/orders/pending
static getPendingOrders = async (req: Request, res: Response) => {
  try {
    const orders = await Order.find({ status: 'pending' })
      .populate('customer', '_id name')
      .populate('picker', '_id name')
      .populate('seller', '_id name sellerNumber')
      .sort({ createdAt: -1 })
    res.json(orders)
  } catch (error) {
    res.status(500).json({ error: 'An error has occurred' })
  }
}

// NUEVO: contador de órdenes nuevas (para la notificación del admin)
// GET /api/orders/pending-count
static getPendingCount = async (req: Request, res: Response) => {
  try {
    const count = await Order.countDocuments({ status: 'pending', source: { $in: ['shop', 'seller'] } })
    res.json({ count })
  } catch (error) {
    res.status(500).json({ error: 'An error has occurred' })
  }
}

}

