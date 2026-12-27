import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  expireStockReservationRepository,
  getExpiredPendingStockReservationRepository,
} from '../../repositories/stockReservation/index.js';
import { releaseProductVariantStockRepository } from '../../repositories/productVariant/index.js';

const expireStockReservationService = async (session = null) => {
  if (!session) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.SERVER.EMPTY_SESSION
    );
  }

  const currentTime = new Date();

  const expiredReservation = await getExpiredPendingStockReservationRepository(
    currentTime,
    session
  );

  if (!expiredReservation.length) {
    return {
      processedCount: 0,
      reservations: [],
    };
  }

  const processedReservations = [];

  for (const reservation of expiredReservation) {
    const updatedReservation = await expireStockReservationRepository(
      reservation._id,
      currentTime,
      session
    );

    if (!updatedReservation) {
      continue;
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

    processedReservations.push(updatedReservation);
  }

  return {
    processedCount: processedReservations.length,
    reservations: processedReservations,
  };
};

export default expireStockReservationService;
