import { ApiResponse, AsyncHandler } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import { revokeUserCouponService } from '../../service/coupon/index.js';

const revokeUserCouponController = AsyncHandler(async (req, res) => {
  const userCouponId = req.params.userCouponId;

  const revokedUserCoupon = await revokeUserCouponService(userCouponId);

  res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        revokedUserCoupon,
        MESSAGES.COUPON.REVOKED
      )
    );
});

export default revokeUserCouponController;
