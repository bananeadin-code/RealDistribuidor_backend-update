import { Router } from "express"
import { SellerController } from "../controllers/SellerController"
import { authenticate } from "../middleware/auth"

const router = Router()

router.get('/',                authenticate, SellerController.getSellers)

router.post('/',               authenticate, SellerController.createSeller)

router.put('/:id',             authenticate, SellerController.updateSeller)

router.delete('/:id',          authenticate, SellerController.deleteSeller)

router.post('/:id/regenerate-code', authenticate, SellerController.regenerateCode)

router.post('/login',                    SellerController.sellerLogin)

router.get('/:sellerId/customers',       SellerController.getMyCustomers)

router.get('/:sellerId/orders',          SellerController.getMyOrders)

export default router
