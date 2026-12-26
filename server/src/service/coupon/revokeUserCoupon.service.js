import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  getUserCouponByIdRepository,
  updateUserCouponRepository,
} from '../../repositories/coupon/index.js';

const revokeUserCouponService = async (userCouponId, session = null) => {
  const userCoupon = await getUserCouponByIdRepository(userCouponId, session);

  if (!userCoupon) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.COUPON.NOT_FOUND);
  }

  if (userCoupon.status === 'REVOKED') {
    return userCoupon;
  }

  const revokedUserCoupon = await updateUserCouponRepository(
    userCoupon._id,
    {
      status: 'REVOKED',
      revokedAt: new Date(),
    },
    session
  );

  if (!revokedUserCoupon) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.COUPON.REVOKE_FAILED
    );
  }

  return revokedUserCoupon;
};

export default revokeUserCouponService;
