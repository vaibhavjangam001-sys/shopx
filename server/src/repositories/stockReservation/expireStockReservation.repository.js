import { StockReservation } from '../../models/index.js';

const expireStockReservationRepository = (
  reservationId,
  currentTime = new Date(),
  session = null
) => {
  return StockReservation.findOneAndUpdate(
    {
      _id: reservationId,
      status: 'PENDING',
      expiresAt: { $lte: currentTime },
    },
    {
      $set: {
        status: 'EXPIRED',
        releasedAt: currentTime,
      },
    },
    {
      returnDocument: 'after',
      runValidators: true,
      session,
    }
  );
};

export default expireStockReservationRepository;
