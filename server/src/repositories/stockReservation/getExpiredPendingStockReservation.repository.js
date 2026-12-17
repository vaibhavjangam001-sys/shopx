import { StockReservation } from '../../models/index.js';

const getExpiredPendingStockReservationRepository = (
  currentTime = new Date(),
  session = null
) => {
  return StockReservation.find({
    status: 'PENDING',
    expiresAt: { $lte: currentTime },
  }).session(session);
};

export default getExpiredPendingStockReservationRepository;
