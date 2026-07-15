import type { Request, Response } from 'express'
import Admin from '../models/Admin' 
import { checkPassword, hashPassword } from '../utils/auth'
import { generateJWT } from '../utils/jwt'

export class AdminController {
    static createAdmin = async (req: Request, res: Response) => {
            try {
                const { password, email } = req.body

                // Prevenir duplicados
                const adminExists = await Admin.findOne({email})
                if(adminExists) {
                    const error = new Error('Admin with this email already exists')
                    return res.status(409).json({error: error.message})
                }

                // Crea un Admin
                const admin = new Admin(req.body)

                // Hash Password
                admin.password = await hashPassword(password)

                admin.save()
                res.send('Admin Registered')
                
            } catch (error) {
                console.log(error)
            }
    }

    static login = async (req: Request, res: Response) => {
        try {
            const { email, password } = req.body
            const admin = await Admin.findOne({email})
            if(!admin){
                const error = new Error("Admin doesn't exists")
                return res.status(404).json({error: error.message})
            }
            const isPasswordCorrect = await checkPassword(password, admin.password)
            if(!isPasswordCorrect) { 
                const error = new Error("Incorrect password")
                return res.status(401).json({error: error.message})
            }
            const token = generateJWT({id: admin._id})
            res.send(token)
            
        } catch (error) {
            console.log(error)
        }
    }

    static admin = async (req: Request, res: Response) => {
        return res.json(req.admin)
    }
}