import mongoose from 'mongoose';
import { ApiError } from '../../utils/index.js';
import {
  updatePaymentRepository,
  getPaymentByIdRepository,
} from '../../repositories/payment/index.js';
import {
  getPaymentAttemptByProviderOrderIdRepository,
  updatePaymentAttemptRepository,
} from '../../repositories/paymentAttempt/index.js';
import {
  getOrderByIdRepository,
  updateOrderRepository,
} from '../../repositories/order/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import { getStockReservationsByOrderIdRepository } from '../../repositories/stockReservation/index.js';
import { confirmStockReservationService } from '../../service/stockReservation/index.js';

const handleRazorpayWebhookService = async (webhookEvent) => {
  const { event, payload } = webhookEvent;

  if (event === 'payment.failed') {
    const razorpayPayment = payload?.payment?.entity;

    if (
      !razorpayPayment?.id ||
      !razorpayPayment?.order_id ||
      razorpayPayment.status !== 'failed'
    ) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        MESSAGES.PAYMENT.INVALID_PAYMENT_DETAILS
      );
    }

    const paymentAttempt = await getPaymentAttemptByProviderOrderIdRepository(
      razorpayPayment.order_id
    );

    if (!paymentAttempt) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.PAYMENT.NOT_FOUND);
    }

    const payment = await getPaymentByIdRepository(paymentAttempt.payment);

    if (!payment) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.PAYMENT.NOT_FOUND);
    }

    if (payment.provider !== 'RAZORPAY') {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        MESSAGES.PAYMENT.INVALID_PAYMENT_DETAILS
      );
    }

    if (
      !Number.isFinite(razorpayPayment.amount) ||
      razorpayPayment.amount !== Math.round(payment.amount * 100) ||
      razorpayPayment.currency !== payment.currency
    ) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        MESSAGES.PAYMENT.INVALID_PAYMENT_DETAILS
      );
    }

    // Successful payment must never become FAILED.
    if (payment.status === 'SUCCESS') {
      return {
        processed: true,
        ignored: true,
        reason: 'PAYMENT_ALREADY_SUCCESSFUL',
      };
    }

    if (paymentAttempt.status === 'SUCCESS') {
      return {
        processed: true,
        ignored: true,
        reason: 'ATTEMPT_ALREADY_SUCCESSFUL',
      };
    }

    const failureReason =
      razorpayPayment.error_description ||
      razorpayPayment.error_reason ||
      razorpayPayment.error_code ||
      'Payment failed';

    let ignored = false;
    let duplicate = false;

    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        ignored = false;
        duplicate = false;

        const updatedAttempt = await updatePaymentAttemptRepository({
          providerOrderId: razorpayPayment.order_id,
          providerPaymentId: razorpayPayment.id,
          status: 'FAILED',
          failureReason,
          session,
        });

        if (!updatedAttempt) {
          const currentAttempt =
            await getPaymentAttemptByProviderOrderIdRepository(
              razorpayPayment.order_id,
              session
            );

          if (!currentAttempt) {
            throw new ApiError(
              HTTP_STATUS.NOT_FOUND,
              MESSAGES.PAYMENT.NOT_FOUND
            );
          }

          if (currentAttempt.status === 'SUCCESS') {
            ignored = true;
            return;
          }

          if (
            currentAttempt.status === 'FAILED' &&
            currentAttempt.providerPaymentId === razorpayPayment.id
          ) {
            duplicate = true;
            return;
          }

          if (
            currentAttempt.status === 'FAILED' &&
            currentAttempt.providerPaymentId !== razorpayPayment.id
          ) {
            throw new ApiError(
              HTTP_STATUS.CONFLICT,
              MESSAGES.PAYMENT.ALREADY_COMPLETED
            );
          }

          throw new ApiError(
            HTTP_STATUS.CONFLICT,
            MESSAGES.PAYMENT.UPDATE_FAILED
          );
        }
      });
    } catch (error) {
      if (error.code === 11000) {
        return {
          processed: true,
          duplicate: true,
        };
      }

      throw error;
    } finally {
      await session.endSession();
    }

    if (ignored) {
      return {
        processed: true,
        ignored: true,
        reason: 'ATTEMPT_ALREADY_SUCCESSFUL',
      };
    }

    if (duplicate) {
      return {
        processed: true,
        duplicate: true,
        reason: 'ATTEMPT_ALREADY_FAILED',
      };
    }

    return {
      processed: true,
      failed: true,
      duplicate: false,
    };
  }

  if (event !== 'payment.captured') {
    return { processed: false, reason: 'UNSUPPORTED_EVENT' };
  }

  const razorpayPayment = payload?.payment?.entity;

  if (
    !razorpayPayment?.id ||
    !razorpayPayment?.order_id ||
    razorpayPayment.status !== 'captured'
  ) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.PAYMENT.INVALID_PAYMENT_DETAILS
    );
  }

  const paymentAttempt = await getPaymentAttemptByProviderOrderIdRepository(
    razorpayPayment.order_id
  );

  if (!paymentAttempt) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.PAYMENT.NOT_FOUND);
  }

  const payment = await getPaymentByIdRepository(paymentAttempt.payment);

  if (!payment) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.PAYMENT.NOT_FOUND);
  }

  if (
    payment.provider !== 'RAZORPAY' ||
    !Number.isFinite(razorpayPayment.amount) ||
    razorpayPayment.amount !== Math.round(payment.amount * 100) ||
    razorpayPayment.currency !== payment.currency
  ) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.PAYMENT.INVALID_PAYMENT_DETAILS
    );
  }

  if (paymentAttempt.status === 'SUCCESS') {
    if (paymentAttempt.providerPaymentId !== razorpayPayment.id) {
      throw new ApiError(
        HTTP_STATUS.CONFLICT,
        MESSAGES.PAYMENT.ALREADY_COMPLETED
      );
    }

    return {
      processed: true,
      duplicate: true,
      reason: 'ATTEMPT_ALREADY_SUCCESSFUL',
    };
  }

  if (payment.status === 'SUCCESS') {
    if (payment.providerPaymentId !== razorpayPayment.id) {
      throw new ApiError(
        HTTP_STATUS.CONFLICT,
        MESSAGES.PAYMENT.ALREADY_COMPLETED
      );
    }

    return {
      processed: true,
      duplicate: true,
      reason: 'PAYMENT_ALREADY_SUCCESSFUL',
    };
  }

  let duplicate = false;
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      duplicate = false;

      const currentAttempt = await getPaymentAttemptByProviderOrderIdRepository(
        razorpayPayment.order_id,
        session
      );

      if (!currentAttempt) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.PAYMENT.NOT_FOUND);
      }

      if (currentAttempt.status === 'SUCCESS') {
        if (currentAttempt.providerPaymentId !== razorpayPayment.id) {
          throw new ApiError(
            HTTP_STATUS.CONFLICT,
            MESSAGES.PAYMENT.ALREADY_COMPLETED
          );
        }

        duplicate = true;
        return;
      }

      const paidAt = new Date();

      const updatedAttempt = await updatePaymentAttemptRepository({
        providerOrderId: razorpayPayment.order_id,
        providerPaymentId: razorpayPayment.id,
        status: 'SUCCESS',
        failureReason: null,
        paidAt,
        session,
      });

      if (!updatedAttempt) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          MESSAGES.PAYMENT.UPDATE_FAILED
        );
      }

      const updatedPayment = await updatePaymentRepository({
        paymentId: payment._id,
        providerPaymentId: razorpayPayment.id,
        session,
      });

      if (!updatedPayment) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          MESSAGES.PAYMENT.UPDATE_FAILED
        );
      }

      // 5. Find Order.
      const order = await getOrderByIdRepository(
        payment.user._id,
        payment.order._id,
        session
      );

      if (!order) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.ORDER.NOT_FOUND);
      }

      if (order.status !== 'PENDING') {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          MESSAGES.ORDER.INVALID_ORDER_DETAILS
        );
      }

      const reservations = await getStockReservationsByOrderIdRepository(
        order._id,
        session
      );

      if (!reservations.length) {
        throw new ApiError(
          HTTP_STATUS.NOT_FOUND,
          MESSAGES.STOCK_RESERVATION.NOT_FOUND
        );
      }

      for (const reservation of reservations) {
        await confirmStockReservationService(reservation._id, session);
      }

      // 6. Confirm Order.
      const updatedOrder = await updateOrderRepository(
        payment.order._id,
        { status: 'CONFIRMED' },
        session
      );

      if (!updatedOrder) {
        throw new ApiError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR,
          MESSAGES.ORDER.UPDATE_FAILED
        );
      }
    });
  } finally {
    await session.endSession();
  }

  if (duplicate) {
    return {
      processed: true,
      duplicate: true,
      reason: 'ATTEMPT_ALREADY_SUCCESSFUL',
    };
  }

  return { processed: true, duplicate: false };
};

export default handleRazorpayWebhookService;
