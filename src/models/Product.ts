import mongoose, { Schema, Document, Types } from 'mongoose'

export type UnitOfMeasure = 'unit' | 'kg' | 'lb' | 'box' | 'case' | 'pallet'

export interface IProduct extends Document {
  productName:               string
  category:                  Types.ObjectId | null
  unitOfMeasure:             UnitOfMeasure
  barcode?:                  string
  expirationDate?:           Date
  stock:                     number
  supplier?:                 Types.ObjectId | null  // ref: 'Supplier' — módulo futuro
  image?:                    string | null
  salePrice:                 number
  promotionalPrice?:         number
  pricePerPiece?:            number
  promotionalPricePerPiece?: number
  cost?:                     number
  piecesPerBox?:             number
  unitsPerPallet?:           number
  boxesPerLayer?:            number
  layersPerPallet?:          number
  weightPerBox?:   number
  weightPerPiece?: number
  freight?:        number
  totalCost?:      number
}

const ProductSchema: Schema = new Schema(
  {
    productName:              { type: String, required: true, trim: true },
    category:                 { type: Schema.Types.ObjectId, ref: 'Category',  default: null },
    unitOfMeasure:            { type: String, enum: ['unit','kg','lb','box','case','pallet'], default: 'unit' },
    barcode:                  { type: String,  default: '' },
    expirationDate:           { type: Date },
    stock:                    { type: Number,  required: true, default: 0 },
    weightPerBox:   { type: Number, default: 0 }, 
    weightPerPiece: { type: Number, default: 0 },
    supplier:                 { type: Schema.Types.ObjectId, ref: 'Supplier',  default: null },
    image:                    { type: String,  default: null },
    salePrice:                { type: Number,  required: true, default: 0 },
    promotionalPrice:         { type: Number,  default: 0 },
    pricePerPiece:            { type: Number,  default: 0 },
    promotionalPricePerPiece: { type: Number,  default: 0 },
    cost:                     { type: Number,  default: 0 },
    freight:        { type: Number, default: 0 },  // flete
    totalCost:      { type: Number, default: 0 },
    piecesPerBox:             { type: Number,  default: 0 },
    unitsPerPallet:           { type: Number,  default: 0 },
    boxesPerLayer:            { type: Number,  default: 0 },
    layersPerPallet:          { type: Number,  default: 0 },
  },
  { timestamps: true }
)

export default mongoose.model<IProduct>('Product', ProductSchema)