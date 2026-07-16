import type { Request, Response } from 'express'
import Customer from '../models/Customer'

// El form del frontend manda '' cuando no hay región/vendedor seleccionado —
// Mongoose no puede castear '' a ObjectId, hay que normalizarlo a null.
const sanitizeRefs = (body: Record<string, unknown>) => ({
    ...body,
    region:      body.region      || null,
    salesperson: body.salesperson || null,
})

export class CustomerController {
    static createCustomer = async (req: Request, res: Response) => {
        try {
            const customer = new Customer(sanitizeRefs(req.body))
            await customer.save()
            res.send('Customer created')
        } catch (error) {
            console.log(error)
            res.status(500).json({ error: 'An error has occurred' })
        }
    }

    // GET /api/customers — con visitCount
    static getCustomers = async (req: Request, res: Response) => {
      const customers = await Customer.aggregate([
        {
          $lookup: {
            from:         'orders',
            localField:   '_id',
            foreignField: 'customer',
            as:           'orders',
          },
        },
        {
          $addFields: { visitCount: { $size: '$orders' } },
        },
        {
          $project: { orders: 0 },
        },
    
        {
          $lookup: {
            from:         'regions',
            localField:   'region',
            foreignField: '_id',
            as:           'region',
          },
        },
        {
          $unwind: {
            path: '$region',
            preserveNullAndEmptyArrays: true,
          },
        },

        {
          $lookup: {
            from:         'sellers',
            localField:   'salesperson',
            foreignField: '_id',
            as:           'salesperson',
          },
        },
        {
          $unwind: {
            path: '$salesperson',
            preserveNullAndEmptyArrays: true,
          },
        },

        { $sort: { name: 1 } },
      ])
      res.json(customers)
    }

    static updateCustomer = async (req: Request, res: Response) => {
        const { id } = req.params
        try {  
            const customer = await Customer.findById(id)
            if(!customer) {
                 const error = new Error("Customer doesn't exists")
                 return res.status(404).json({error: error.message})
            }

            await customer.updateOne(sanitizeRefs(req.body))
            res.send('Customer updated')
        } catch (error) {
            console.log(error)
            res.status(500).json({ error: 'An error has occurred' })
        }
    }

    static deleteCustomer = async (req: Request, res: Response) => {
        const { id } = req.params
        try {
            const customer = await Customer.findById(id)
            if(!customer) {
                const error = new Error("Customer doesn't exists")
                return res.status(404).json({error: error.message})
            }
            await customer.deleteOne()
            res.send('Customer deleted')
        } catch (error) {
            console.log(error)
            res.status(500).json({ error: 'An error has occurred' })
        }
    }

    // POST /api/customers/shop-login
    static shopLogin = async (req: Request, res: Response) => {
      try {
        const { email, accessCode } = req.body
        const customer = await Customer
          .findOne({ email: email.trim().toLowerCase(), accessCode })
          .populate('region', '_id regionName regionCode deliveryFee')
        if (!customer) return res.status(401).json({ error: 'Invalid email or access code' })
        res.json(customer)
      } catch (error) {
        res.status(500).json({ error: 'An error has occurred' })
      }
    }
    
    // POST /api/customers/:id/regenerate-code
    static regenerateCode = async (req: Request, res: Response) => {
      try {
        const code = Math.floor(100000 + Math.random() * 900000).toString()
        const customer = await Customer.findByIdAndUpdate(
          req.params.id, { accessCode: code }, { new: true }
        )
        if (!customer) return res.status(404).json({ error: 'Not found' })
        res.json({ accessCode: customer.accessCode })
      } catch (error) {
        res.status(500).json({ error: 'An error has occurred' })
      }
    }

}