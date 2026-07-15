import mongoose, { Schema, Document } from 'mongoose'

export interface ISupplier extends Document {
  name:           string
  email?:         string
  phone?:         string
  contactPerson?: string
  address?:       string
  city?:          string
  paymentTerms?:  string
  notes?:         string
}

const SupplierSchema: Schema = new Schema(
  {
    name:          { type: String, required: true, trim: true },
    email:         { type: String, default: '' },
    phone:         { type: String, default: '' },
    contactPerson: { type: String, default: '' },
    address:       { type: String, default: '' },
    city:          { type: String, default: '' },
    paymentTerms:  { type: String, default: '' },
    notes:         { type: String, default: '' },
  },
  { timestamps: true }
)

export default mongoose.model<ISupplier>('Supplier', SupplierSchema)