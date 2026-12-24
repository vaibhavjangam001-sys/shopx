import { CouponUserUsage } from '../../models/index.js';

const getCouponUserUsageRepository = (couponId, userId, session = null) => {
  const query = CouponUserUsage.findOne({
    coupon: couponId,
    user: userId,
  });

  if (session) {
    query.session(session);
  }

  return query;
};

export default getCouponUserUsageRepository;
