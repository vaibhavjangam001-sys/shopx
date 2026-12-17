import { StockReservation } from '../../models/index.js';

const getStockReservationByIdRepository = (reservationId, session = null) => {
  return StockReservation.findById(reservationId).session(session);
};

export default getStockReservationByIdRepository;
