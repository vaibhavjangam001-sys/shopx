import { ApiResponse, AsyncHandler } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import { validateCouponService } from '../../service/coupon/index.js';

const validateCouponController = AsyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { couponCode } = req.body;

  const result = await validateCouponService(userId, couponCode);

  res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, result, MESSAGES.COUPON.FETCHED));
});

export default validateCouponController;
