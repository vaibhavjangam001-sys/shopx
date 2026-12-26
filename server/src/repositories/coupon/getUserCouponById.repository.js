import { UserCoupon } from '../../models/index.js';

const getUserCouponByIdRepository = (userCouponId, session = null) => {
  return UserCoupon.findOne({ _id: userCouponId }).session(session);
};

export default getUserCouponByIdRepository;
