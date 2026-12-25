import { UserCoupon } from '../../models/index.js';

const getUserCouponsRepository = (userId, session = null) => {
  return UserCoupon.find({
    user: userId,
    status: 'ACTIVE',
  })
    .populate('coupon')
    .session(session);
};

export default getUserCouponsRepository;
