import { Router } from 'express';
import {
  createCouponController,
  getCouponByIdController,
  getCouponsController,
  updateCouponController,
  deleteCouponController,
  validateCouponController,
  assignCouponController,
  getUserCouponsController,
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
  assignCouponValidator,
  revokeUserCouponValidator,
} from '../../validators/coupon/index.js';
import { ROLES } from '../../constants/index.js';
import revokeUserCouponController from '../../controllers/coupon/revokeUserCoupon.controller.js';

const couponRouter = Router();

// assign coupon to user
couponRouter.post(
  '/assign',
  authenticationMiddleware,
  authorizeMiddleware(ROLES.ADMIN),
  assignCouponValidator,
  validationMiddleware,
  assignCouponController
);

// validate coupon
couponRouter.post(
  '/validate',
  authenticationMiddleware,
  validateCouponValidator,
  validationMiddleware,
  validateCouponController
);

couponRouter.patch(
  '/assignments/revoke/:userCouponId',
  authenticationMiddleware,
  authorizeMiddleware(ROLES.ADMIN),
  revokeUserCouponValidator,
  validationMiddleware,
  revokeUserCouponController
);

//get all my coupons
couponRouter.get(
  '/my-coupons',
  authenticationMiddleware,
  getUserCouponsController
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
