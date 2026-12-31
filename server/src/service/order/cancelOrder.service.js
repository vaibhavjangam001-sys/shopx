import mongoose from 'mongoose';
import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';

import { getOrderForUpdateRepository } from '../../repositories/order/index.js';

import cancelOrderWithinTransactionService from './cancelOrderWithinTransaction.service.js';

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

    const updatedOrder = await cancelOrderWithinTransactionService(
      order,
      session
    );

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
