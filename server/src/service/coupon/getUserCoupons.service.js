import { getUserCouponsRepository } from '../../repositories/coupon/index.js';

const getUserCouponsService = async (userId, session = null) => {
  return await getUserCouponsRepository(userId, session);
};

export default getUserCouponsService;
