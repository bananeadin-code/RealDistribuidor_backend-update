import { Router } from "express"
import { body, param } from 'express-validator'
import { handleInputErrors } from "../middleware/validation"
import { ProductController } from "../controllers/ProductController"
import { authenticate } from "../middleware/auth"
import { upload } from "../middleware/upload"

const router = Router()

router.get('/', ProductController.getProducts)

router.post('/create',
    authenticate,
    upload.single('image'),
    handleInputErrors,
    ProductController.createProduct
)

router.get('/:id',
    authenticate,
    param('id').isMongoId().withMessage('Invalid Id'),
    handleInputErrors,
    ProductController.getProductById)

router.put('/:productId',
    authenticate,
    upload.single('image'),
    param('productId').isMongoId().withMessage('Invalid product'),
    body('productName')
        .notEmpty().withMessage('Product name is required'),
    handleInputErrors,
    body('stock')
        .notEmpty().withMessage('Product stock is required'),
    ProductController.updateProduct
)

router.patch('/:productId',
    authenticate,
    param('productId').isMongoId().withMessage('Invalid product'),
    body('stock')
        .notEmpty().withMessage('Stock is required'),
    handleInputErrors,

    ProductController.updateProductStock
)

router.delete('/:productId',
    authenticate,
    param('productId').isMongoId().withMessage('Invalid product'),
    handleInputErrors,
    ProductController.deleteproduct
)


export default router