import mongoose, { Schema, Document } from 'mongoose'

export interface IPicker extends Document {
  name:       string
  accessCode: string
}

const PickerSchema: Schema = new Schema(
  {
    name:       { type: String, required: true, trim: true },
    accessCode: {
      type:    String,
      default: () => Math.floor(100000 + Math.random() * 900000).toString(),
    },
  },
  { timestamps: true }
)

export default mongoose.model<IPicker>('Picker', PickerSchema)