import { param } from 'express-validator';

const revokeUserCouponValidator = [
  param('userCouponId')
    .trim()
    .notEmpty()
    .withMessage('Coupon ID is required.')
    .bail()
    .isMongoId()
    .withMessage('Invalid coupon ID.'),
];

export default revokeUserCouponValidator;
