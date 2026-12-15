import mongoose from 'mongoose';
import { ApiError } from '../../utils/index.js';
import {
  getPaymentByIdRepository,
  updatePaymentRefundRepository,
} from '../../repositories/payment/index.js';
import {
  getRefundByProviderRefundIdRepository,
  updatePendingRefundRepository,
} from '../../repositories/refund/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';

const handleRazorpayRefundWebhookService = async (event, payload) => {
  const razorpayRefund = payload?.refund?.entity;

  if (
    !razorpayRefund?.id ||
    !razorpayRefund?.payment_id ||
    !Number.isSafeInteger(razorpayRefund.amount) ||
    razorpayRefund.amount <= 0 ||
    !razorpayRefund.currency
  ) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.PAYMENT.INVALID_PAYMENT_DETAILS
    );
  }

  const refund = await getRefundByProviderRefundIdRepository(razorpayRefund.id);

  if (!refund) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.REFUND.NOT_FOUND);
  }

  if (
    refund.provider !== 'RAZORPAY' ||
    razorpayRefund.amount !== Math.round(refund.amount * 100) ||
    razorpayRefund.currency !== refund.currency
  ) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.PAYMENT.INVALID_PAYMENT_DETAILS
    );
  }

  const payment = await getPaymentByIdRepository(refund.payment);

  if (!payment) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.PAYMENT.NOT_FOUND);
  }

  if (
    payment.provider !== 'RAZORPAY' ||
    payment.providerPaymentId !== razorpayRefund.payment_id
  ) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.PAYMENT.INVALID_PAYMENT_DETAILS
    );
  }

  if (!['refund.processed', 'refund.failed'].includes(event)) {
    return {
      processed: false,
      reason: 'UNSUPPORTED_EVENT',
    };
  }

  const expectedStatus = event === 'refund.processed' ? 'processed' : 'failed';

  if (razorpayRefund.status !== expectedStatus) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.PAYMENT.INVALID_PAYMENT_DETAILS
    );
  }

  const session = await mongoose.startSession();

  let result;

  try {
    await session.withTransaction(async () => {
      const updateData =
        event === 'refund.processed'
          ? {
              status: 'PROCESSED',
              processedAt: new Date(),
              failureReason: null,
            }
          : {
              status: 'FAILED',
              failureReason:
                razorpayRefund.error_description ||
                razorpayRefund.error_reason ||
                razorpayRefund.error_code ||
                'Refund failed',
            };

      const updatedRefund = await updatePendingRefundRepository(
        refund._id,
        updateData,
        session
      );

      if (!updatedRefund) {
        result = {
          processed: true,
          duplicate: true,
        };

        return;
      }

      if (event === 'refund.processed') {
        const updatedPayment = await updatePaymentRefundRepository(
          payment._id,
          refund.amount,
          session
        );

        if (!updatedPayment) {
          throw new ApiError(
            HTTP_STATUS.CONFLICT,
            MESSAGES.PAYMENT.UPDATE_FAILED
          );
        }
      }

      result = {
        processed: true,
        duplicate: false,
        refundStatus: updateData.status,
      };
    });

    return result;
  } finally {
    await session.endSession();
  }
};

export default handleRazorpayRefundWebhookService;
