import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  decrementCouponUsageRepository,
  decrementCouponUserUsageRepository,
} from '../../repositories/coupon/index.js';

const rollbackcouponUsageService = async (couponId, userId, session = null) => {
  if (!session) {
    throw new ApiError(HTTP_STATUS.CONFLICT, MESSAGES.SERVER.EMPTY_SESSION);
  }

  const updatedCoupon = await decrementCouponUsageRepository(
    couponId,
    userId,
    session
  );

  if (!updatedCoupon) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      MESSAGES.COUPON.USAGE_ROLLBACK_FAILED
    );
  }

  const updatedUserUsage = await decrementCouponUserUsageRepository(
    couponId,
    userId,
    session
  );

  if (!updatedUserUsage) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.COUPON.USER_USAGE_ROLLBACK_FAILED
    );
  }

  return {
    couponId,
    userId,
    globalUsedCount: updatedCoupon.usedCount,
    UserUsedCount: updatedUserUsage.usedCount,
  };
};

export default rollbackcouponUsageService;
