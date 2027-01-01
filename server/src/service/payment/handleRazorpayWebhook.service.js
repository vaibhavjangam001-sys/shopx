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
import { createRefundService } from '../../service/refund/index.js';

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

    if (payment.status === 'SUCCESS') {
      if (payment.providerPaymentId !== razorpayPayment.id) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          MESSAGES.PAYMENT.ALREADY_COMPLETED
        );
      }

      if (paymentAttempt.status !== 'SUCCESS') {
        const updatedAttempt = await updatePaymentAttemptRepository({
          providerOrderId: razorpayPayment.order_id,
          providerPaymentId: razorpayPayment.id,
          status: 'SUCCESS',
          failureReason: null,
          paidAt: payment.paidAt,
        });

        if (!updatedAttempt) {
          throw new ApiError(
            HTTP_STATUS.CONFLICT,
            MESSAGES.PAYMENT.UPDATE_FAILED
          );
        }
      }

      const order = await getOrderByIdRepository(
        payment.user._id,
        payment.order._id
      );

      if (!order) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.ORDER.NOT_FOUND);
      }

      if (order.status === 'CANCELLED') {
        const remainingAmount = payment.amount - payment.refundedAmount;

        if (remainingAmount > 0) {
          await createRefundService(
            payment.user._id,
            payment._id,
            remainingAmount,
            'Late payment after order cancellation',
            'ORDER_CANCELLED',
            `late-payment-${payment._id}`
          );
        }

        return {
          processed: true,
          latePayment: true,
          refundInitiated: remainingAmount > 0,
        };
      }

      return {
        processed: true,
        ignored: true,
        reason: 'PAYMENT_ALREADY_SUCCESSFUL',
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

  let duplicate = false;
  let latePayment = false;

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      duplicate = false;
      latePayment = false;

      const currentAttempt = await getPaymentAttemptByProviderOrderIdRepository(
        razorpayPayment.order_id,
        session
      );

      if (!currentAttempt) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.PAYMENT.NOT_FOUND);
      }

      if (
        currentAttempt.status === 'SUCCESS' &&
        currentAttempt.providerPaymentId !== razorpayPayment.id
      ) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          MESSAGES.PAYMENT.ALREADY_COMPLETED
        );
      }

      const currentPayment = await getPaymentByIdRepository(
        payment._id,
        session
      );

      if (!currentPayment) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.PAYMENT.NOT_FOUND);
      }

      let paidAt = currentPayment.paidAt;

      if (currentPayment.status === 'SUCCESS') {
        if (currentPayment.providerPaymentId !== razorpayPayment.id) {
          throw new ApiError(
            HTTP_STATUS.CONFLICT,
            MESSAGES.PAYMENT.ALREADY_COMPLETED
          );
        }
      } else {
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

        paidAt = updatedPayment.paidAt;
      }

      if (currentAttempt.status !== 'SUCCESS') {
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
      }

      const order = await getOrderByIdRepository(
        payment.user._id,
        payment.order._id,
        session
      );

      if (!order) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.ORDER.NOT_FOUND);
      }

      if (order.status === 'CANCELLED') {
        latePayment = true;
        return;
      }

      if (!['PENDING', 'CONFIRMED'].includes(order.status)) {
        throw new ApiError(HTTP_STATUS.CONFLICT, MESSAGES.ORDER.UPDATE_FAILED);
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

      if (order.status === 'PENDING') {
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
      } else {
        duplicate = true;
      }
    });
  } finally {
    await session.endSession();
  }

  if (latePayment) {
    const refundedAmount = payment.amount - payment.refundedAmount;

    if (refundedAmount > 0) {
      await createRefundService(
        payment.user._id,
        payment._id,
        refundedAmount,
        'Late payment after order cancellation',
        'ORDER_CANCELLED',
        `late-payment-${payment._id}`
      );
    }

    return {
      processed: true,
      latePayment: true,
      refundInitiated: refundedAmount > 0,
    };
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
