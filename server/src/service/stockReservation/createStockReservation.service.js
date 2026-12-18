import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import { createStockReservationRepository } from '../../repositories/stockReservation/index.js';
import { reserveProductVariantStockRepository } from '../../repositories/productVariant/index.js';

const RESERVATION_DURATION = 15 * 60 * 1000;

const createStockReservationService = async (
  orderId,
  userId,
  productVariantId,
  quantity,
  session
) => {
  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.STOCK_RESERVATION.INVALID_QUANTITY
    );
  }

  if (!session) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.SERVER.EMPTY_SESSION);
  }

  const reservedVariant = await reserveProductVariantStockRepository(
    productVariantId,
    quantity,
    session
  );

  if (!reservedVariant) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      MESSAGES.PRODUCT_VARIANT.INSUFFICIENT_STOCK
    );
  }

  console.log('hi2');

  const expiresAt = new Date(Date.now() + RESERVATION_DURATION);

  const [reservation] = await createStockReservationRepository(
    {
      order: orderId,
      user: userId,
      productVariant: productVariantId,
      quantity,
      expiresAt,
    },
    session
  );

  if (!reservation) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.STOCK_RESERVATION.FAILED_CREATE
    );
  }

  return reservation;
};

export default createStockReservationService;
