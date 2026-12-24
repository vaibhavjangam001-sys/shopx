import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  incrementCouponUserUsageRepository,
  incrementCouponUsageRepository,
  createCouponUserUsageRepository,
  getCouponUserUsageRepository,
} from '../../repositories/coupon/index.js';
const redeemCouponService = async (
  couponId,
  userId,
  perUserLimit,
  session = null
) => {
  const globalUsage = await incrementCouponUsageRepository(couponId, session);

  if (!globalUsage) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.COUPON.USAGE_LIMIT_REACHED
    );
  }

  const couponUserUsage = await getCouponUserUsageRepository(
    couponId,
    userId,
    session
  );

  if (couponUserUsage) {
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

  try {
    const newUsage = await createCouponUserUsageRepository(
      couponId,
      userId,
      session
    );

    return newUsage;
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    if (session) {
      throw error;
    }

    const updateUsage = await incrementCouponUserUsageRepository(
      couponId,
      userId,
      perUserLimit
    );

    if (!updateUsage) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        MESSAGES.COUPON.USER_USAGE_LIMIT_REACHED
      );
    }

    return updateUsage;
  }
};

export default redeemCouponService;
