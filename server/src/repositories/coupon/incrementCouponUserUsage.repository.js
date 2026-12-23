import { CouponUserUsage } from '../../models/index.js';

const incrementCouponUserUsageRepository = (
  couponId,
  userId,
  perUserLimit,
  session = null
) => {
  return CouponUserUsage.findOneAndUpdate(
    {
      user: userId,
      coupon: couponId,
      usedCount: { $lt: perUserLimit },
    },
    {
      $inc: { usedCount: 1 },
    },
    {
      returnDocument: 'after',
      session,
    }
  );
};

export default incrementCouponUserUsageRepository;
