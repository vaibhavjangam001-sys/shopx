import { Coupon } from '../../models/index.js';

const incrementCouponUsageRepository = (couponId, session = null) => {
  return Coupon.findOneAndUpdate(
    {
      _id: couponId,
      isActive: true,
      isDeleted: false,
      startDate: { $lte: new Date() },
      expiryDate: { $gte: new Date() },
      $or: [
        { usageLimit: null },
        { $expr: { $lt: ['$usedCount', '$usageLimit'] } },
      ],
    },
    {
      $inc: {
        usedCount: 1,
      },
    },
    {
      returnDocument: 'after',
      session,
    }
  );
};

export default incrementCouponUsageRepository;
