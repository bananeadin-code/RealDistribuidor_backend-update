import mongoose, { Schema, Document } from 'mongoose'

export interface ISeller extends Document {
  name:         string
  accessCode:   string
  sellerNumber: number   // secuencial — 1, 2, 3... se muestra en el frontend como 0001, 0002...
}

const SellerSchema: Schema = new Schema(
  {
    name:       { type: String, required: true, trim: true },
    accessCode: {
      type:    String,
      default: () => Math.floor(100000 + Math.random() * 900000).toString(),
    },
    sellerNumber: { type: Number, required: true },
  },
  { timestamps: true }
)

export default mongoose.model<ISeller>('Seller', SellerSchema)
