import mongoose, { Schema, Document } from 'mongoose'

export interface IAdmin extends Document {
    name: string
    email: string
    password: string
}

const AdminSchema: Schema = new Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    }
}, {timestamps: false})

const Admin = mongoose.model<IAdmin>('Admin', AdminSchema)

export default Admin