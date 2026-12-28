import { ApiResponse, AsyncHandler } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import { cancelOrderService } from '../../service/order/index.js';

const cancelOrderController = AsyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { orderId } = req.params;

  const cancelledOrder = await cancelOrderService(userId, orderId);

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        cancelledOrder,
        MESSAGES.ORDER.CANCEL_SUCCESS
      )
    );
});

export default cancelOrderController;
