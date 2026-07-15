import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { PurchaseOrderController } from "../controllers/PurchaseOrderController";
import { CustomerController } from "../controllers/CustomerController";
import Customer from "../models/Customer";

const router = Router()

router.get('/all',
    authenticate,
    CustomerController.getCustomers
)

router.post('/create',
    authenticate,
    CustomerController.createCustomer
)

router.post('/shop-login',
    CustomerController.shopLogin
)

router.put('/:id/edit',
    authenticate,
    CustomerController.updateCustomer
)

router.post('/:id/regenerate-code',
    CustomerController.regenerateCode
)

router.delete('/:id/delete',
    authenticate,
    CustomerController.deleteCustomer
)


export default router