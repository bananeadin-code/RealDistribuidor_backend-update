import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IPOItem {
  product:     Types.ObjectId
  productName: string         // snapshot del nombre al crear la orden
  quantity:    number
  unitPrice:   number
  total:       number
  weightPerPiece?: number
  itemWeight?:     number
}

export type POStatus = 'pending' | 'sent' | 'received' | 'cancelled'

export interface IPurchaseOrder extends Document {
  supplier:             Types.ObjectId
  items:                IPOItem[]
  subtotal:             number
  total:                number
  freight?:             number   // flete de la orden completa, agregado al recibir
  status:               POStatus
  expectedDeliveryDate: Date
  receivedAt?:          Date
  notes?:               string
  sentAt?:      Date
  totalWeight?: number
  createdAt:  Date


}

const POItemSchema = new Schema<IPOItem>(
  {
    product:     { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    quantity:    { type: Number, required: true, min: 1 },
    unitPrice:   { type: Number, required: true, min: 0 },
    total:       { type: Number, required: true, min: 0 },
    weightPerPiece: { type: Number, default: 0 },
    itemWeight:     { type: Number, default: 0 },
  },
  { _id: false }
)

const PurchaseOrderSchema = new Schema<IPurchaseOrder>(
  {
    supplier:             { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
    items:                { type: [POItemSchema], default: [] },
    subtotal:             { type: Number, required: true, default: 0 },
    total:                { type: Number, required: true, default: 0 },
    freight:              { type: Number, default: 0 },
    status:               { type: String, enum: ['pending', 'sent', 'received','cancelled'], default: 'pending' },
    expectedDeliveryDate: { type: Date, required: true },
    receivedAt:           { type: Date },
    notes:                { type: String, default: '' },
    sentAt:      { type: Date },
    totalWeight: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export default mongoose.model<IPurchaseOrder>('PurchaseOrder', PurchaseOrderSchema)