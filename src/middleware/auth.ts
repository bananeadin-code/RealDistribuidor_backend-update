import { Request, Response, NextFunction } from "express";
import jwt from 'jsonwebtoken'
import Admin, { IAdmin } from "../models/Admin";

declare global {
    namespace Express {
        interface Request {
            admin?: IAdmin // Definir un Admin con cada Request en adelante
        }
    }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
   const bearer = req.headers.authorization
   if(!bearer) {
        const error = new Error('Unauthorized')
        return res.status(401).json({error: error.message})
   } 

   const [, token ] = bearer.split(' ')

   try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        if(typeof decoded === 'object' && decoded.id){
            const admin = await Admin.findById(decoded.id).select('_id name email')
            if(admin) {
                req.admin = admin
            } else {
                res.status(500).json({error: 'Invalid Token'})
            }
        }
        
   } catch (error) {
        res.status(500).json({error: 'Invalid Token'})
   }

   next()
}