import { UserCoupon } from '../../models/index.js';

const getUserCouponRepository = (couponId, userId, session = null) => {
  return UserCoupon.findOne({
    coupon: couponId,
    user: userId,
  }).session(session);
};

export default getUserCouponRepository;
