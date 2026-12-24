import { Coupon } from '../../models/index.js';

const getCouponByIdRepository = async (couponId, session = null) => {
  return await Coupon.findOne({
    _id: couponId,
    isDeleted: false,
  }).session(session);
};

export default getCouponByIdRepository;
