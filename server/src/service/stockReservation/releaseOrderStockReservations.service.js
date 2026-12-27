import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  expireStockReservationRepository,
  getStockReservationsByOrderIdRepository,
  releaseStockReservationRepository,
} from '../../repositories/stockReservation/index.js';
import { releaseProductVariantStockRepository } from '../../repositories/productVariant/index.js';

const releaseOrderStockReservationsService = async (
  orderId,
  session = null
) => {
  if (!session) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.SERVER.EMPTY_SESSION
    );
  }

  const currentTime = new Date();

  const reservations = await getStockReservationsByOrderIdRepository(
    orderId,
    session
  );

  let releasedCount = 0;

  for (const reservation of reservations) {
    if (reservation.status !== 'PENDING') {
      continue;
    }

    const isExpired = reservation.expiresAt <= currentTime;

    const updatedReservation = isExpired
      ? await expireStockReservationRepository(
          reservation._id,
          currentTime,
          session
        )
      : await releaseStockReservationRepository(
          reservation._id,
          'RELEASED',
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

    releasedCount++;
  }

  return {
    releasedCount,
  };
};

export default releaseOrderStockReservationsService;
