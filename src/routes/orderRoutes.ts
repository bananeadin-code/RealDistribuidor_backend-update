import { Router } from "express"
import { param } from "express-validator"
import { handleInputErrors } from "../middleware/validation"
import { authenticate } from "../middleware/auth"
import { SaleController } from "../controllers/OrderController"


const router = Router()

router.get('/all', SaleController.getSales)

router.get('/completed', SaleController.getCompletedSales)

router.post('/create',
    handleInputErrors,
    SaleController.createSale
)

router.post('/shop', SaleController.createShopOrder)

router.patch('/:id/edit', authenticate,
    param('id').isMongoId().withMessage('Invalid Id'),
    handleInputErrors,
    SaleController.updateSaleStatus
)

router.patch('/:id/notes', authenticate,
    param('id').isMongoId().withMessage('Invalid Id'),
    handleInputErrors,
    SaleController.updateSaleNotes
)

router.patch('/:id/fulfill',   SaleController.fulfillOrder)   // picker (sin JWT)

router.get('/pending',         authenticate, SaleController.getPendingOrders)

router.get('/pending-count',   authenticate, SaleController.getPendingCount)

router.delete('/cleanup-old',  authenticate, SaleController.cleanupOldSales)

export default router