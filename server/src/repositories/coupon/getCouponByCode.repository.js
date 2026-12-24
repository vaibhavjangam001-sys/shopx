import { Coupon } from '../../models/index.js';

const getCouponByCodeRepository = (couponCode, session = null) => {
  return Coupon.findOne({
    code: couponCode.trim().toUpperCase(),
    isDeleted: false,
  }).session(session);
};

export default getCouponByCodeRepository;
