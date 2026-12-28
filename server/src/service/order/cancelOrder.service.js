import mongoose from 'mongoose';
import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  getOrderForUpdateRepository,
  updateOrderRepository,
} from '../../repositories/order/index.js';
import { releaseOrderStockReservationsService } from '../../service/stockReservation/index.js';
import { restoreCartItemRepository } from '../../repositories/cart/index.js';
import { rollbackCouponUsageService } from '../../service/coupon/index.js';

const cancelOrderService = async (userId, orderId) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const order = await getOrderForUpdateRepository(orderId, session);

    if (!order) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.ORDER.NOT_FOUND);
    }

    const isOwner = order.user.toString() === userId.toString();

    if (!isOwner) {
      throw new ApiError(HTTP_STATUS.FORBIDDEN, MESSAGES.AUTH.FORBIDDEN);
    }

    if (order.status !== 'PENDING') {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.ORDER.UPDATE_FAILED);
    }

    await releaseOrderStockReservationsService(orderId, session);
    await restoreCartItemRepository(order.user, order.items, session);

    if (order.coupon && !order.couponUsageRolledBack) {
      await rollbackCouponUsageService(order.coupon, order.user, session);
    }

    const updatedOrder = await updateOrderRepository(
      orderId,
      {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        couponUsageRolledBack: Boolean(order.coupon),
      },
      session,
      'PENDING'
    );

    if (!updatedOrder) {
      throw new ApiError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        MESSAGES.ORDER.CANCEL_FAILED
      );
    }

    await session.commitTransaction();

    return updatedOrder;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    await session.endSession();
  }
};

export default cancelOrderService;
