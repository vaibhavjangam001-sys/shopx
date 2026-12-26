import { ApiResponse, AsyncHandler } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import { assignCouponService } from '../../service/coupon/index.js';

const assignCouponController = AsyncHandler(async (req, res) => {
  const { userId, couponId } = req.body;

  const assignedCoupon = await assignCouponService(
    userId,
    couponId,
    req.user.id
  );

  res
    .status(HTTP_STATUS.CREATED)
    .json(
      new ApiResponse(
        HTTP_STATUS.CREATED,
        assignedCoupon,
        MESSAGES.COUPON.ASSIGNED_SUCCESSFULLY
      )
    );
});

export default assignCouponController;
