import { Order } from '../../models/index.js';

const getExpiredPendingOrdersRepository = (
  currentDate = new Date(),
  session = null
) => {
  return Order.find({
    status: 'PENDING',
    isDeleted: false,
    expiresAt: {
      $ne: null,
      $lte: currentDate,
    },
  }).session(session);
};

export default getExpiredPendingOrdersRepository;
