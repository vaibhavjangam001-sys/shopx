import { UserCoupon } from '../../models/index.js';

const createUserCouponRepository = async (userCouponData, session = null) => {
  const [userCoupon] = await UserCoupon.create([userCouponData], { session });

  return userCoupon;
};

export default createUserCouponRepository;
