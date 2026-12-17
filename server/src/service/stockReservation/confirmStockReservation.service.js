import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  confirmStockReservationRepository,
  getStockReservationByIdRepository,
} from '../../repositories/stockReservation/index.js';
import { confirmProductVariantStockRepository } from '../../repositories/productVariant/index.js';

const confirmStockReservationService = async (
  reservationId,
  session = null
) => {
  if (!session) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.SERVER.EMPTY_SESSION
    );
  }

  const reservation = await getStockReservationByIdRepository(
    reservationId,
    session
  );

  if (!reservation) {
    throw new ApiError(
      HTTP_STATUS.NOT_FOUND,
      MESSAGES.STOCK_RESERVATION.NOT_FOUND
    );
  }

  if (reservation.status === 'CONFIRMED') {
    return reservation;
  }

  if (reservation.status !== 'PENDING') {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      MESSAGES.STOCK_RESERVATION.NOT_PENDING
    );
  }

  const currentTime = new Date();

  if (reservation.expiresAt <= currentTime) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      MESSAGES.STOCK_RESERVATION.EXPIRED
    );
  }

  const confirmedReservation = await confirmStockReservationRepository(
    reservationId,
    currentTime,
    session
  );

  if (!confirmedReservation) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      MESSAGES.STOCK_RESERVATION.FAILED_CONFIRM
    );
  }

  const updatedVariant = await confirmProductVariantStockRepository(
    reservation.productVariant,
    reservation.quantity,
    session
  );

  if (!updatedVariant) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      MESSAGES.STOCK_RESERVATION.UNABLE_CONFIRM
    );
  }

  return confirmedReservation;
};

export default confirmStockReservationService;
