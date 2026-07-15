import type { Request, Response } from 'express'
import Product from '../models/Product'
import PurchaseOrder from '../models/purchaseOrder'
import { buildPOHtml } from '../utils/poTemplate'
import { sendEmailWithPDF } from '../services/emailService'
import { generatePDFFromHTML } from '../services/pdfService'

export class PurchaseOrderController {

    static getPO = async (req: Request, res: Response) => {
        try {
            const pos = await PurchaseOrder.find().populate('supplier', 'name')
            res.send(pos)
        } catch (error) {
            console.log(error)
        }
    }

    static createPO = async (req: Request, res: Response) => {
        try {
            const po = new PurchaseOrder(req.body)
            await po.save()
            res.send('Purchase Order created')
        } catch (error) {
            console.log(error)
        }
    }

    static sendPO = async (req: Request, res: Response) => {
      try {
        const po = await PurchaseOrder
          .findById(req.params.id)
          .populate('supplier', 'name email phone address')
      
        if (!po) return res.status(404).json({ message: 'PO not found' })
        if (po.status !== 'pending') return res.status(400).json({ message: 'PO already processed' })
        
        // Cambia status PRIMERO
        po.status = 'sent'
        po.sentAt = new Date()
        await po.save()
    
        const supplierEmail = (po.supplier as any)?.email
    
        let emailSent = false
    
        if (supplierEmail && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
          try {
            const html      = buildPOHtml(po as any)
            const pdfBuffer = await generatePDFFromHTML(html)
            const shortId   = String(po._id).slice(-6).toUpperCase()
          
            await sendEmailWithPDF({
              to:          supplierEmail,
              subject:     `Purchase Order #${shortId} — Real Distribuidor`,
              html: `
                <p>Hello <strong>${(po.supplier as any)?.name}</strong>,</p>
                <p>Please find attached your purchase order <strong>#${shortId}</strong>.</p>
                <br>
                <p>Real Distribuidor<br>5701 Ogden Ave, Cicero, IL 60804<br>(630)-215-6252</p>
              `,
              pdfBuffer,
              pdfFileName: `PO-${shortId}.pdf`,
            })
            emailSent = true
          } catch (emailError) {
            console.error('Email failed (PO still sent):', emailError)
          }
        }
      
        res.json({ ...po.toObject(), _emailSent: emailSent })
      } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'An error has occurred' })
      }
    }

  static receivePO = async (req: Request, res: Response) => {
    try {
      const { items: receivedItems, freight } = req.body
      const po = await PurchaseOrder.findById(req.params.id)
      if (!po) return res.status(404).json({ message: 'PO not found' })
      if (!['pending', 'sent'].includes(po.status)) {
        return res.status(400).json({ message: 'PO already received or cancelled' })
      }
    
      let newTotal       = 0
      let newSubtotal    = 0
      let newTotalWeight = 0
    
      // Actualiza cada item con lo realmente recibido
      po.items = po.items.map(item => {
        const received = receivedItems?.find(
          (r: any) => String(r.product) === String(item.product)
        )
        // Si no se envía nada, asume que llegó completo (toda la cantidad)
        const receivedQty = received
          ? Number(received.receivedQuantity)
          : item.quantity
      
        const lineTotal  = parseFloat((receivedQty * item.unitPrice).toFixed(2))
        const lineWeight = parseFloat((receivedQty * (item.weightPerPiece ?? 0)).toFixed(4))
      
        newTotal       += lineTotal
        newSubtotal    += lineTotal
        newTotalWeight += lineWeight
      
        // Actualiza la cantidad a la real recibida
        item.quantity = receivedQty
        item.total    = lineTotal
        item.itemWeight = lineWeight
        return item
      })
    
      // Suma stock SOLO de lo realmente recibido
      await Promise.all(
        po.items.map(item =>
          Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
        )
      )
    
      const freightAmount = parseFloat((Number(freight) || 0).toFixed(2))

      po.subtotal    = parseFloat(newSubtotal.toFixed(2))
      po.total       = parseFloat((newTotal + freightAmount).toFixed(2))
      po.freight     = freightAmount
      po.totalWeight = parseFloat(newTotalWeight.toFixed(4))
      po.status      = 'received'
      po.receivedAt  = new Date()
      await po.save()
    
      res.json(po)
    } catch (error) {
      console.log(error)
      res.status(500).json({ error: 'An error has occurred' })
    }
} 
  
static cleanupOldPOs = async (req: Request, res: Response) => {
  try {
    const old = await PurchaseOrder.find({ status: { $in: ['received', 'cancelled'] }})
      .sort({ createdAt: 1 }).limit(30).select('_id')
    const ids = old.map(o => o._id)
    await PurchaseOrder.deleteMany({ _id: { $in: ids } })
    res.json({ deleted: ids.length })
  } catch (error) {
    res.status(500).json({ error: 'An error has occurred' })
  }
}
    
    static cancelPO = async (req: Request, res: Response) => {
        const po = await PurchaseOrder.findById(req.params.id)
        if (!po) return res.status(404).json({ message: 'PO not found' })
        if (!['pending', 'sent'].includes(po.status)) {
            return res.status(400).json({ message: 'PO already received or cancelled' })
        }
        po.status = 'cancelled'
        await po.save()
        res.json(po)
    }
}