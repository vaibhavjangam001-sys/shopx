import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  createCouponUserusageRepository,
  getCouponUserUsageRepository,
} from '../../repositories/coupon/index.js';
import incrementCouponUserUsageRepository from '../../repositories/coupon/incrementCouponUserUsage.repository';

const redeemCouponService = async (
  couponId,
  userId,
  perUserLimit,
  session = null
) => {
  const couponUserusage = await getCouponUserUsageRepository(userId, couponId);

  if (couponUserusage) {
    const updateUsage = await incrementCouponUserUsageRepository(
      couponId,
      userId,
      perUserLimit,
      session
    );

    if (!updateUsage) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        MESSAGES.COUPON.USER_USAGE_LIMIT_REACHED
      );
    }

    return updateUsage;
  }

  const newUsage = await createCouponUserusageRepository(
    couponId,
    userId,
    session
  );

  return newUsage;
};

export default incrementCouponUserUsageRepository;
