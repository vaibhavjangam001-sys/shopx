import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  getCouponByCodeRepository,
  getCouponUserUsageRepository,
  checkUserCouponAssignmentRepository,
} from '../../repositories/coupon/index.js';
import { getCartSummaryService } from '../../service/cart/index.js';

const validateCouponService = async (couponCode, userId, session = null) => {
  const coupon = await getCouponByCodeRepository(couponCode, session);

  if (!coupon) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.COUPON.NOT_FOUND);
  }

  if (coupon.isAssignedOnly) {
    const isAssigned = await checkUserCouponAssignmentRepository(
      coupon._id,
      userId,
      session
    );

    if (!isAssigned) {
      throw new ApiError(
        HTTP_STATUS.FORBIDDEN,
        MESSAGES.COUPON.NOT_ASSIGNED_TO_USER
      );
    }
  }

  if (!coupon.isActive) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.COUPON.IN_ACTIVE);
  }

  const currentDate = new Date();

  if (currentDate < coupon.startDate) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.COUPON.NOT_ACTIVETED);
  }

  if (currentDate > coupon.expiryDate) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.COUPON.EXPIRED);
  }

  const cartSummary = await getCartSummaryService(userId, session);

  if (cartSummary.subTotal < coupon.minOrderAmount) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.COUPON.REQUIRED_MINIMUM_AMT(coupon.minOrderAmount)
    );
  }

  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.COUPON.USAGE_LIMIT_REACHED
    );
  }

  const couponUserUsage = await getCouponUserUsageRepository(
    coupon._id,
    userId,
    session
  );

  if (couponUserUsage && couponUserUsage.usedCount >= coupon.perUserLimit) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.COUPON.USER_USAGE_LIMIT_REACHED
    );
  }

  let discountAmount = 0;

  if (coupon.discountType === 'PERCENTAGE') {
    discountAmount = (cartSummary.subTotal * coupon.discountValue) / 100;

    if (coupon.maxDiscount !== null && discountAmount > coupon.maxDiscount) {
      discountAmount = coupon.maxDiscount;
    }
  } else if (coupon.discountType === 'FIXED') {
    discountAmount = Math.min(coupon.discountValue, cartSummary.subTotal);
  }

  discountAmount = Number(discountAmount.toFixed(2));

  const finalAmount = Number(
    (cartSummary.subTotal - discountAmount).toFixed(2)
  );

  return {
    couponId: coupon._id,
    couponCode: coupon.code,
    perUserLimit: coupon.perUserLimit,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    subTotal: cartSummary.subTotal,
    discountAmount,
    finalAmount,
  };
};

export default validateCouponService;
