import { ApiError, createRazorpayRefund } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  createRefundRepository,
  getRefundByIdempotencyKeyRepository,
  updateRefundRepository,
} from '../../repositories/refund/index.js';
import { getPaymentByIdRepository } from '../../repositories/payment/index.js';

const createRefundService = async (
  userId,
  paymentId,
  amount,
  reason = null,
  source = 'USER',
  idempotencyKey = null
) => {
  if (!['USER', 'ORDER_CANCELLED'].includes(source)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.REFUND.FAILED_REFUND);
  }

  if (source === 'ORDER_CANCELLED' && !idempotencyKey) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.REFUND.FAILED_REFUND);
  }
  const payment = await getPaymentByIdRepository(paymentId);

  if (!payment) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.PAYMENT.NOT_FOUND);
  }

  if (payment.user._id.toString() !== userId.toString()) {
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      MESSAGES.REFUND.PAYMENT_NOT_OWNED
    );
  }

  if (source === 'ORDER_CANCELLED') {
    const existingRefund =
      await getRefundByIdempotencyKeyRepository(idempotencyKey);

    if (existingRefund) {
      if (
        existingRefund.payment.toString() !== payment._id.toString() ||
        existingRefund.source !== 'ORDER_CANCELLED' ||
        existingRefund.order.toString() !== payment.order._id.toString()
      ) {
        throw new ApiError(HTTP_STATUS.CONFLICT, MESSAGES.REFUND.FAILED_REFUND);
      }

      return existingRefund;
    }
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.REFUND.INVALID_AMOUNT);
  }

  const remainingAmount = payment.amount - payment.refundedAmount;

  if (amount > remainingAmount) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.REFUND.AMOUNT_EXCEEDS_REMAINING
    );
  }

  if (payment.status !== 'SUCCESS') {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.REFUND.PAYMENT_NOT_SUCCESSFUL
    );
  }

  if (!payment.providerPaymentId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.PAYMENT.NOT_FOUND);
  }

  let refund;

  try {
    refund = await createRefundRepository({
      payment: payment._id,
      order: payment.order._id,
      user: userId,
      provider: payment.provider,
      amount,
      currency: payment.currency,
      status: 'PENDING',
      reason,
      source,
      ...(idempotencyKey && { idempotencyKey }),
    });
  } catch (error) {
    if (error.code === 11000 && idempotencyKey) {
      const existingRefund =
        await getRefundByIdempotencyKeyRepository(idempotencyKey);

      if (existingRefund) {
        return existingRefund;
      }
    }

    throw error;
  }

  if (!refund) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.REFUND.FAILED_REFUND
    );
  }

  const amountInPaise = Math.round(amount * 100);

  const razorpayRefund = await createRazorpayRefund({
    paymentId: payment.providerPaymentId,
    amountInPaise,
    receipt: refund._id.toString(),
    notes: {
      shopxRefundId: refund._id.toString(),
      shopxPaymentId: payment._id.toString(),
    },
  });

  if (!razorpayRefund?.id || !razorpayRefund?.status) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.SERVER.INTERNAL_ERROR
    );
  }

  const updatedRefund = await updateRefundRepository(refund._id, {
    providerRefundId: razorpayRefund.id,
  });

  if (!updatedRefund) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.SERVER.INTERNAL_ERROR
    );
  }

  return updatedRefund;
};

export default createRefundService;
