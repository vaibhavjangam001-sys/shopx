import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import { getRefundByIdRepository } from '../../repositories/refund/index.js';
import { getPaymentByIdRepository } from '../../repositories/payment/index.js';
import { fetchRazorpayRefunds } from '../../utils/index.js';
import { updateRefundRequestStatusRepository } from '../../repositories/refund/index.js';
import handleRazorpayRefundWebhookService from './handleRazorpayRefundWebhook.service.js';

const reconcileUnknownRefundService = async (refundId) => {
  const refund = await getRefundByIdRepository(refundId);

  if (!refund) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.REFUND.NOT_FOUND);
  }

  if (!['UNKNOWN', 'SUBMITTED'].includes(refund.requestStatus)) {
    return {
      processed: false,
      reason: 'REFUND_NOT_RECONCILABLE',
    };
  }

  const payment = await getPaymentByIdRepository(refund.payment);

  if (!payment) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.PAYMENT.NOT_FOUND);
  }

  if (payment.provider !== 'RAZORPAY' || !payment.providerPaymentId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.PAYMENT.NOT_FOUND);
  }

  const razorpayResponse = await fetchRazorpayRefunds(
    payment.providerPaymentId
  );

  const razorpayRefunds = razorpayResponse.items || [];

  const matchingRefund = razorpayRefunds.find(
    (item) =>
      item.receipt === refund._id.toString() ||
      item.notes?.shopxRefundId === refund._id.toString()
  );

  if (!matchingRefund) {
    return {
      processed: false,
      reason: 'REFUND_NOT_FOUND_ON_RAZORPAY',
    };
  }

  if (
    !matchingRefund.id ||
    matchingRefund.payment_id !== payment.providerPaymentId ||
    matchingRefund.amount !== Math.round(refund.amount * 100) ||
    matchingRefund.currency !== refund.currency
  ) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.PAYMENT.INVALID_PAYMENT_DETAILS
    );
  }

  let updatedRefund = refund;

  if (refund.requestStatus === 'UNKNOWN') {
    updatedRefund = await updateRefundRequestStatusRepository(
      refund._id,
      'UNKNOWN',
      {
        requestStatus: 'SUBMITTED',
        providerRefundId: matchingRefund.id,
      }
    );

    if (!updatedRefund) {
      return {
        processed: false,
        reason: 'REFUND_ALREADY_UPDATED',
      };
    }
  } else if (refund.providerRefundId !== matchingRefund.id) {
    throw new ApiError(HTTP_STATUS.CONFLICT, MESSAGES.REFUND.FAILED_REFUND);
  }

  if (matchingRefund.status === 'processed') {
    return await handleRazorpayRefundWebhookService('refund.processed', {
      refund: {
        entity: matchingRefund,
      },
    });
  }

  if (matchingRefund.status === 'failed') {
    return await handleRazorpayRefundWebhookService('refund.failed', {
      refund: {
        entity: matchingRefund,
      },
    });
  }

  if (['pending', 'processing'].includes(matchingRefund.status)) {
    return {
      processed: true,
      refundStatus: 'PENDING',
      requestStatus: 'SUBMITTED',
    };
  }

  return {
    processed: true,
    refundId: updatedRefund._id,
    providerRefundId: updatedRefund.providerRefundId,
    razorpayStatus: matchingRefund.status,
  };
};

export default reconcileUnknownRefundService;
