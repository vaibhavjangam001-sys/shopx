import { UserCoupon } from '../../models/index.js';

const updateUserCouponRepository = (
  userCouponId,
  updateData,
  session = null
) => {
  return UserCoupon.findOneAndUpdate(
    userCouponId,
    { $set: updateData },
    { new: true, returnDocument: 'after', session }
  );
};

export default updateUserCouponRepository;
