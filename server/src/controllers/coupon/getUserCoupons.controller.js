import { ApiResponse, AsyncHandler } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import { getUserCouponsService } from '../../service/coupon/index.js';

const getUserCouponsController = AsyncHandler(async (req, res) => {
  const user = req.user.id;

  const coupons = await getUserCouponsService(user);

  res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, coupons, MESSAGES.COUPON.FETCHED_ALL)
    );
});

export default getUserCouponsController;
