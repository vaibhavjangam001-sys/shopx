import { Router } from 'express';
import {
  createCouponController,
  getCouponByIdController,
  getCouponsController,
  updateCouponController,
  deleteCouponController,
  validateCouponController,
} from '../../controllers/coupon/index.js';
import {
  authenticationMiddleware,
  authorizeMiddleware,
  validationMiddleware,
} from '../../middlewares/index.js';
import {
  couponQueryValidator,
  createCouponValidator,
  getCouponByIdValidator,
  updateCouponValidator,
  deleteCouponValidator,
  validateCouponValidator,
} from '../../validators/coupon/index.js';
import { ROLES } from '../../constants/index.js';

const couponRouter = Router();

couponRouter.post(
  '/validate',
  authenticationMiddleware,
  validateCouponValidator,
  validationMiddleware,
  validateCouponController
);

// Get all coupons
couponRouter.get(
  '/',
  authenticationMiddleware,
  authorizeMiddleware(ROLES.ADMIN),
  couponQueryValidator,
  validationMiddleware,
  getCouponsController
);

// Get coupon by ID
couponRouter.get(
  '/:couponId',
  authenticationMiddleware,
  authorizeMiddleware(ROLES.ADMIN),
  getCouponByIdValidator,
  validationMiddleware,
  getCouponByIdController
);

// Create coupon
couponRouter.post(
  '/',
  authenticationMiddleware,
  authorizeMiddleware(ROLES.ADMIN),
  createCouponValidator,
  validationMiddleware,
  createCouponController
);

// Update coupon
couponRouter.patch(
  '/:couponId',
  authenticationMiddleware,
  authorizeMiddleware(ROLES.ADMIN),
  updateCouponValidator,
  validationMiddleware,
  updateCouponController
);

// Delete coupon
couponRouter.delete(
  '/:couponId',
  authenticationMiddleware,
  authorizeMiddleware(ROLES.ADMIN),
  deleteCouponValidator,
  validationMiddleware,
  deleteCouponController
);

export default couponRouter;
