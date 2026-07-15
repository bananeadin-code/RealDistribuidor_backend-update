import { Router } from "express"
import { PickerController } from "../controllers/PickerController"
import { authenticate } from "../middleware/auth"

const router = Router()

router.get('/',                authenticate, PickerController.getPickers)

router.post('/',               authenticate, PickerController.createPicker)

router.put('/:id',             authenticate, PickerController.updatePicker)

router.delete('/:id',          authenticate, PickerController.deletePicker)

router.post('/:id/regenerate-code', authenticate, PickerController.regenerateCode)

router.post('/login',                    PickerController.pickerLogin)

router.get('/available-orders',          PickerController.getAvailableOrders)

router.get('/:pickerId/orders',          PickerController.getMyOrders)

router.post('/orders/:orderId/claim',    PickerController.claimOrder)

router.post('/orders/:orderId/release',  PickerController.releaseOrder)


export default router