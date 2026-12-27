import { Coupon } from '../../models/index.js';

const decrementCouponUsageRepository = (couponId, session = null) => {
  return Coupon.findOneAndUpdate(
    {
      _id: couponId,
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

export default decrementCouponUsageRepository;
