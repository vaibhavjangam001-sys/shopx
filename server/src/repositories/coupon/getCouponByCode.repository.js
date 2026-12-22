import { Coupon } from '../../models/index.js';

const getCouponByCodeRepository = (couponCode) => {
  return Coupon.findOne({
    code: couponCode.trim().toUpperCase(),
    isDeleted: false,
  });
};

export default getCouponByCodeRepository;
