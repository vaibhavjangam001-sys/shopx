import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import { findUserByIdRepository } from '../../repositories/user/index.js';
import {
  createUserCouponRepository,
  getCouponByIdRepository,
  getUserCouponRepository,
  updateUserCouponRepository,
} from '../../repositories/coupon/index.js';

const assignCouponService = async (
  userId,
  couponId,
  adminId,
  session = null
) => {
  const user = await findUserByIdRepository(userId, session);

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.USER.NOT_FOUND);
  }

  const coupon = await getCouponByIdRepository(couponId, session);

  if (!coupon) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.COUPON.NOT_FOUND);
  }

  if (!coupon.isActive) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.COUPON.IN_ACTIVE);
  }

  const currentDate = new Date();

  if (currentDate < coupon.startDate) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.COUPON.NOT_ACTIVATED);
  }

  if (currentDate > coupon.expiryDate) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.COUPON.EXPIRED);
  }

  const existingAssignment = await getUserCouponRepository(
    couponId,
    userId,
    session
  );

  if (existingAssignment) {
    if (existingAssignment.status === 'ACTIVE') {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        MESSAGES.COUPON.ALREADY_ASSIGNED
      );
    }

    return await updateUserCouponRepository(
      existingAssignment._id,
      {
        status: 'ACTIVE',
        assignedBy: adminId,
        assignedAt: currentDate,
        revokedAt: null,
      },
      session
    );
  }

  return await createUserCouponRepository(
    {
      user: userId,
      coupon: couponId,
      assignedBy: adminId,
    },
    session
  );
};

export default assignCouponService;
