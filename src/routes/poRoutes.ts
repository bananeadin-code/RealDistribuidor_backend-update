import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { PurchaseOrderController } from "../controllers/PurchaseOrderController";

const router = Router()

router.get('/all',
    authenticate,
    PurchaseOrderController.getPO
)

router.post('/create',
    authenticate,
    PurchaseOrderController.createPO
)

router.patch('/:id/send',
    authenticate,
    PurchaseOrderController.sendPO
)

router.patch('/:id/receive',
    authenticate,
    PurchaseOrderController.receivePO
)

router.patch('/:id/cancel',
    authenticate,
    PurchaseOrderController.cancelPO
)

router.delete('/cleanup-old',  authenticate, PurchaseOrderController.cleanupOldPOs)

export default router