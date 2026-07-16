import mongoose, { Schema, Document, Types } from 'mongoose'

export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'check' | 'other'
export type SaleStatus    = 'pending' | 'fulfilled' | 'completed' | 'refunded' | 'cancelled'

export interface ISaleItem {
  product:        Types.ObjectId
  productName:    string
  barcode?:       string
  quantity:       number          // cantidad solicitada
  pickedQuantity?: number         // cantidad realmente surtida
  unitPrice:      number
  total:          number          // se recalcula con pickedQuantity al completar
  weightPerPiece?: number
  itemWeight?:    number          // pickedQuantity * weightPerPiece
}

export interface ISale extends Document {
  customer?:      Types.ObjectId | null
  items:          ISaleItem[]
  subtotal:       number
  total:          number
  totalWeight?:   number          // peso real surtido
  paymentMethod:  PaymentMethod
  status:         SaleStatus
  notes?:         string
  deliveryExtraAmount?: number    // opcional, sumado al total al asignarlo (ej. cargo extra de delivery)
  source:         'admin' | 'shop' | 'seller' // de dónde vino
  picker?:        Types.ObjectId | null
  pickerName?:    string
  pickedAt?:      Date
  seller?:        Types.ObjectId | null
  sellerName?:    string
}
const SaleItemSchema = new Schema<ISaleItem>(
  {
    product:        { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName:    { type: String, required: true },
    barcode:        { type: String, default: '' },
    quantity:       { type: Number, required: true, min: 0 },
    pickedQuantity: { type: Number, default: null },
    unitPrice:      { type: Number, required: true, min: 0 },
    total:          { type: Number, required: true, min: 0 },
    weightPerPiece: { type: Number, default: 0 },
    itemWeight:     { type: Number, default: 0 },
  },
  { _id: false }
)

const SaleSchema = new Schema<ISale>(
  {
    customer:      { type: Schema.Types.ObjectId, ref: 'Customer', default: null },
    items:         { type: [SaleItemSchema], default: [] },
    subtotal:      { type: Number, required: true, default: 0 },
    total:         { type: Number, required: true, default: 0 },
    totalWeight:   { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ['cash','card','transfer','check','other'], default: 'cash' },
    status:        { type: String, enum: ['pending','fulfilled','completed','refunded','cancelled'], default: 'completed' },
    notes:         { type: String, default: '' },
    deliveryExtraAmount: { type: Number, default: 0 },
    source:        { type: String, enum: ['admin','shop','seller'], default: 'admin' },
    picker:        { type: Schema.Types.ObjectId, ref: 'Picker', default: null },
    pickerName:    { type: String, default: '' },
    pickedAt:      { type: Date },
    seller:        { type: Schema.Types.ObjectId, ref: 'Seller', default: null },
    sellerName:    { type: String, default: '' },
  },
  { timestamps: true }
)

export default mongoose.model<ISale>('Order', SaleSchema)