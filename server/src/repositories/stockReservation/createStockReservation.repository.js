import { StockReservation } from '../../models/index.js';

const createStockReservationRepository = (reservationData, session = null) => {
  return StockReservation.create([reservationData], { session });
};

export default createStockReservationRepository;
