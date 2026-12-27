import { CouponUserUsage } from '../../models/index.js';

const decrementCouponUserUsageRepository = (
  couponId,
  userId,
  session = null
) => {
  return CouponUserUsage.findOneAndUpdate(
    {
      coupon: couponId,
      user: userId,
      usedCount: {
        $gt: 0,
      },
    },
    {
      $inc: {
        usedCount: -1,
      },
    },
    {
      returnDocument: 'after',
      session,
    }
  );
};

export default decrementCouponUserUsageRepository;
