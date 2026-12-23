import { body } from 'express-validator';

const validateCouponValidator = [
  body('couponCode')
    .trim()
    .notEmpty()
    .withMessage('Coupon code is required.')
    .bail()
    .isString()
    .withMessage('Coupon code must be a string.')
    .bail()
    .isLength({ min: 3, max: 50 })
    .withMessage('Coupon code must be between 3 and 50 characters.'),
];

export default validateCouponValidator;
