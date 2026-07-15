import { Router } from "express"
import { body } from 'express-validator'
import { handleInputErrors } from "../middleware/validation"
import { AdminController } from "../controllers/AdminController"
import { authenticate } from "../middleware/auth"

const router = Router()

router.post('/',
    body('name')
        .notEmpty().withMessage('Name is required'),
    body('email')
        .notEmpty().withMessage('Email is required'),
    body('password')
        .notEmpty().withMessage('Password is required'),
    handleInputErrors,
    AdminController.createAdmin
)

router.post('/login',
    body('email')
        .notEmpty().withMessage('Email is required'),
    body('password')
        .notEmpty().withMessage('Password is required'),
    handleInputErrors,
    AdminController.login
)

router.get('/user',
    authenticate,
    AdminController.admin
)

export default router