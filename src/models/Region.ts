import mongoose, { Schema, Document } from 'mongoose'

export interface IRegion extends Document {
    regionName: string
    regionCode: string
    deliveryFee: number
}

const RegionSchema: Schema = new Schema({
    regionName: {
        type: String,
        required: true
    },
    regionCode: {
        type: String,
        required: true
    },
    deliveryFee: {
        type: Number,
        required: true
    }
}, {timestamps: false})

const Region = mongoose.model<IRegion>('Region', RegionSchema)

export default Region