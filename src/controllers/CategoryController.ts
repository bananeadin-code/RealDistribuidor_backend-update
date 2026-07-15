import type { Request, Response } from 'express'
import Category from '../models/Category'

export class CategoryController {

    static createCategory = async (req: Request, res: Response) =>  {
        try {
            const category = new Category(req.body)
            await category.save()
            res.send('Category created')
        } catch (error) {
            console.log(error)
        }
    }

    static getCategories = async (req: Request, res: Response) => {
        try {
            const categories = await Category.find()
            res.send(categories)
        } catch (error) {
            console.log(error)
        }
    }

    static deleteCategory = async (req: Request, res: Response) => {
        const {id} = req.params
        try {
            const category = await Category.findById(id)
            await category.deleteOne()
            res.send('Category deleted')
        } catch (error) {
            console.log(error)
        }
    }   
}