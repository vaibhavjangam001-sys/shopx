import { UserCoupon } from '../../models/index.js';

const checkUserCouponAssignmentRepository = (
  couponId,
  userId,
  session = null
) => {
  return UserCoupon.exists({
    coupon: couponId,
    user: userId,
    status: 'ACTIVE',
  }).session(session);
};

export default checkUserCouponAssignmentRepository;
