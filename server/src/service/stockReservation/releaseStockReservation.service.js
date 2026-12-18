import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  getStockReservationByIdRepository,
  releaseStockReservationRepository,
} from '../../repositories/stockReservation/index.js';
import { releaseProductVariantStockRepository } from '../../repositories/productVariant/index.js';

const releaseStockReservationService = async (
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

  const releasedReservation = await releaseStockReservationRepository(
    reservationId,
    'RELEASED',
    currentTime,
    session
  );

  if (!releasedReservation) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      MESSAGES.STOCK_RESERVATION.NOT_PENDING
    );
  }

  const releasedVariant = await releaseProductVariantStockRepository(
    reservation.productVariant,
    reservation.quantity,
    session
  );

  if (!releasedVariant) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      MESSAGES.STOCK_RESERVATION.UNABLE_RELEASE
    );
  }

  return releasedReservation;
};

export default releaseStockReservationService;
