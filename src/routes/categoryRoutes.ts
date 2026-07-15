import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { CategoryController } from "../controllers/CategoryController";
import { param } from "express-validator";

const router = Router()

router.get('/all',
    authenticate,
    CategoryController.getCategories
)

router.post('/create',
    authenticate,
    CategoryController.createCategory
)

router.delete('/delete/:id',
    authenticate,
    param('id').isMongoId().withMessage('Invalid id'),
    CategoryController.deleteCategory
)

export default router