import { CouponUserUsage } from '../../models/index.js';

const getCouponUserUsageRepository = (userId, couponId) => {
  return CouponUserUsage.findOne({
    user: userId,
    coupon: couponId,
  });
};

export default getCouponUserUsageRepository;
