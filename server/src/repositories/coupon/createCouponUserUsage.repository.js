import { CouponUserUsage } from '../../models/index.js';

const createCouponUserusageRepository = (couponId, userId, session = null) => {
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

export default createCouponUserusageRepository;
