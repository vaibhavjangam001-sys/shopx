import { body } from 'express-validator';

const assignCouponValidator = [
  body('userId')
    .notEmpty()
    .trim()
    .withMessage('User ID is required')
    .bail()
    .isMongoId()
    .withMessage('Invalid user ID'),

  body('couponId')
    .notEmpty()
    .trim()
    .withMessage('Coupon ID is required')
    .isMongoId()
    .withMessage('Invalid coupon ID'),
];

export default assignCouponValidator;
