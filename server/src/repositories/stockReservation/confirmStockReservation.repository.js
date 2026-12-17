import { StockReservation } from '../../models/index.js';

const confirmStockReservationRepository = (
  reservationId,
  currentTime = new Date(),
  session = null
) => {
  return StockReservation.findOneAndUpdate(
    {
      _id: reservationId,
      status: 'PENDING',
      expiresAt: { $gt: currentTime },
    },
    {
      $set: {
        status: 'CONFIRMED',
        confirmedAt: currentTime,
      },
    },
    {
      returnDocument: 'after',
      runValidators: true,
      session,
    }
  );
};

export default confirmStockReservationRepository;
