import mongoose, { Schema, Document, Types } from 'mongoose'

export interface ICustomer extends Document {
  name:    string
  phone?:  string
  email?:  string
  address?: string
  region?: Types.ObjectId | null
  salesperson?: Types.ObjectId | null
  notes?:  string
  accessCode: string
}

const CustomerSchema: Schema = new Schema(
  {
    name:    { type: String, required: true, trim: true },
    phone:   { type: String, default: '' },
    email:   { type: String, default: '' },
    address: { type: String, default: '' },
    notes:   { type: String, default: '' },
    region: { type: Schema.Types.ObjectId, ref: 'Region', default: null },
    salesperson: { type: Schema.Types.ObjectId, ref: 'Seller', default: null },
    accessCode: {
    type:    String,
    default: () => Math.floor(100000 + Math.random() * 900000).toString(),
},
  },
  { timestamps: true }
)

export default mongoose.model<ICustomer>('Customer', CustomerSchema)