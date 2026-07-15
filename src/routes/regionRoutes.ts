import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { body, param } from "express-validator";
import { handleInputErrors } from "../middleware/validation";
import { RegionController } from "../controllers/RegionController";

const router = Router()

router.post('/create',
    authenticate,
    handleInputErrors,
    RegionController.createRegion
)

router.get('/all', RegionController.getRegions)

router.get('/:id',
     authenticate, 
     param('id').isMongoId().withMessage('Invalid Id'),
     RegionController.getRegionById
)

router.put('/:id/edit',
    param('id').isMongoId().withMessage('Invalid Id'),
    authenticate,
    handleInputErrors,
    RegionController.updateRegion
)

router.delete('/:id/delete',
    authenticate,
    param('id').isMongoId().withMessage('Invalid Id'),
    handleInputErrors,
    RegionController.deleteRegion
)

export default router