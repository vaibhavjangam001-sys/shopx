import { StockReservation } from '../../models/index.js';

const releaseStockReservationRepository = (
  reservationId,
  status = 'RELEASED',
  currentTime = new Date(),
  session = null
) => {
  return StockReservation.findOneAndUpdate(
    {
      _id: reservationId,
      status: 'PENDING',
    },
    {
      $set: {
        status,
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

export default releaseStockReservationRepository;
