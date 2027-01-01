import { ApiError, createRazorpayRefund } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  createRefundRepository,
  getRefundByIdempotencyKeyRepository,
  claimRefundRequestRepository,
  updateRefundRequestStatusRepository,
} from '../../repositories/refund/index.js';
import { getPaymentByIdRepository } from '../../repositories/payment/index.js';

const validateExistingRefund = (refund, payment, source, amount) => {
  if (
    refund.payment.toString() !== payment._id.toString() ||
    refund.source !== source ||
    refund.order.toString() !== payment.order._id.toString() ||
    refund.amount !== amount
  ) {
    throw new ApiError(HTTP_STATUS.CONFLICT, MESSAGES.REFUND.FAILED_REFUND);
  }
};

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

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.REFUND.INVALID_AMOUNT);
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

  let refund = null;

  if (source === 'ORDER_CANCELLED') {
    refund = await getRefundByIdempotencyKeyRepository(idempotencyKey);

    if (refund) {
      validateExistingRefund(refund, payment, source, amount);
    }
  }

  if (!refund) {
    const remainingAmount = payment.amount - payment.refundedAmount;

    if (amount > remainingAmount) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        MESSAGES.REFUND.AMOUNT_EXCEEDS_REMAINING
      );
    }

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
        refund = await getRefundByIdempotencyKeyRepository(idempotencyKey);

        if (!refund) {
          throw error;
        }

        validateExistingRefund(refund, payment, source, amount);
      } else {
        throw error;
      }
    }
  }

  if (!refund) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.REFUND.FAILED_REFUND
    );
  }

  const claimedRefund = await claimRefundRequestRepository(refund._id);

  if (!claimedRefund) {
    return refund;
  }

  let razorpayRefund;

  try {
    razorpayRefund = await createRazorpayRefund({
      paymentId: payment.providerPaymentId,
      amountInPaise: Math.round(amount * 100),
      receipt: refund._id.toString(),
      notes: {
        shopxRefundId: refund._id.toString(),
        shopxPaymentId: payment._id.toString(),
      },
    });
  } catch (error) {
    await updateRefundRequestStatusRepository(refund._id, 'PROCESSING', {
      requestStatus: 'UNKNOWN',
    });

    throw error;
  }

  if (!razorpayRefund?.id || !razorpayRefund?.status) {
    await updateRefundRequestStatusRepository(refund._id, 'PROCESSING', {
      requestStatus: 'UNKNOWN',
    });

    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.SERVER.INTERNAL_ERROR
    );
  }

  const updatedRefund = await updateRefundRequestStatusRepository(
    refund._id,
    'PROCESSING',
    {
      requestStatus: 'SUBMITTED',
      providerRefundId: razorpayRefund.id,
    }
  );

  if (!updatedRefund) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      MESSAGES.SERVER.INTERNAL_ERROR
    );
  }

  return updatedRefund;
};

export default createRefundService;
