import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import { updateOrderRepository } from '../../repositories/order/index.js';
import { releaseOrderStockReservationsService } from '../../service/stockReservation/index.js';
import { restoreCartItemRepository } from '../../repositories/cart/index.js';
import { rollbackCouponUsageService } from '../../service/coupon/index.js';

const cancelOrderWithinTransactionService = async (order, session = null) => {
  if (!session) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.SERVER.EMPTY_SESSION
    );
  }

  if (order.status !== 'PENDING') {
    throw new ApiError(HTTP_STATUS.CONFLICT, MESSAGES.ORDER.UPDATE_FAILED);
  }

  await releaseOrderStockReservationsService(order._id, session);
  await restoreCartItemRepository(order.user, order.items, session);

  if (order.coupon && !order.couponUsageRolledBack) {
    await rollbackCouponUsageService(order.coupon, order.user, session);
  }

  const updatedOrder = await updateOrderRepository(
    order._id,
    {
      status: 'CANCELLED',
      cancelledAt: new Date(),
      couponUsageRolledBack: Boolean(order.coupon),
    },
    session,
    'PENDING'
  );

  if (!updatedOrder) {
    throw new ApiError(HTTP_STATUS.CONFLICT, MESSAGES.ORDER.UPDATE_FAILED);
  }

  return updatedOrder;
};

export default cancelOrderWithinTransactionService;
