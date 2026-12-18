import { StockReservation } from '../../models/index.js';

const getStockReservationsByOrderIdRepository = (orderId, session = null) => {
  return StockReservation.find({
    order: orderId,
  }).session(session);
};

export default getStockReservationsByOrderIdRepository;
