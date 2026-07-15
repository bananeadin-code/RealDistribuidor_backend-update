import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { param } from "express-validator";
import { SupplierController } from "../controllers/SupplierController";

const router = Router()

router.get('/all',
    authenticate,
    SupplierController.getSuppliers
)

router.get('/:id',
    authenticate,
    SupplierController.getSupplierById
)

router.post('/create',
    authenticate,
    SupplierController.createSupplier
)

router.put('/edit/:id',
    authenticate,
    SupplierController.updateSupplier
)

router.delete('/delete/:id',
    authenticate,
    param('id').isMongoId().withMessage('Invalid id'),
    SupplierController.deleteSupplier
)

export default router