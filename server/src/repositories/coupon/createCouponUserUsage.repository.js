import { CouponUserUsage } from '../../models/index.js';

const createCouponUserUsageRepository = (couponId, userId, session = null) => {
  return CouponUserUsage.create(
    [
      {
        coupon: couponId,
        user: userId,
        usedCount: 1,
      },
    ],
    {
      session,
    }
  );
};

export default createCouponUserUsageRepository;
