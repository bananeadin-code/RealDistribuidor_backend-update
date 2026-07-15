import type { Request, Response } from 'express'
import Region from '../models/Region'

export class RegionController {
    static createRegion = async (req: Request, res: Response) => {
        try {  
            const region = new Region(req.body)
            await region.save()
            res.send('Region created')
        } catch (error) {
            console.log(error)
        }
    }

    static getRegions = async (req: Request, res: Response) => {
        try {  
            const regions = await Region.find()
            res.send(regions)
        } catch (error) {
            console.log(error)
        }
    }

    static getRegionById = async (req: Request, res: Response) => {
        const { id } = req.params
        try {  
            const region = await Region.findById(id)
            res.send(region)
        } catch (error) {
            console.log(error)
        }
    }

    static updateRegion = async (req: Request, res: Response) => {
        const { id } = req.params
        try {  
            const region = await Region.findById(id)
            if(!region) {
                 const error = new Error("Region doesn't exists")
                 return res.status(404).json({error: error.message})
            }
 
            await region.updateOne(req.body)
            res.send('Region updated')
        } catch (error) {
            console.log(error)
        }
    }

    static deleteRegion = async (req: Request, res: Response) => {
        const { id } = req.params
        try {  
            const region = await Region.findById(id)
            if(!region) {
                const error = new Error("Region doesn't exists")
                return res.status(404).json({error: error.message})
            }
            await region.deleteOne()
            res.send('Region deleted')
        } catch (error) {
            console.log(error)
        }
    }
}