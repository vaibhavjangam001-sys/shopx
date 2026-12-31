import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import { getExpiredPendingOrdersRepository } from '../../repositories/order/index.js';
import cancelOrderWithinTransactionService from './cancelOrderWithinTransaction.service.js';

const expirePendingOrdersService = async (session = null) => {
  if (!session) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.SERVER.EMPTY_SESSION
    );
  }

  const currentTime = new Date();

  const expiredOrders = await getExpiredPendingOrdersRepository(
    currentTime,
    session
  );

  if (!expiredOrders.length) {
    return {
      processedCount: 0,
      orders: [],
    };
  }

  const processedOrders = [];

  for (const order of expiredOrders) {
    const cancelledOrder = await cancelOrderWithinTransactionService(
      order,
      session
    );

    processedOrders.push(cancelledOrder);
  }

  return {
    processedCount: processedOrders.length,
    orders: processedOrders,
  };
};

export default expirePendingOrdersService;
