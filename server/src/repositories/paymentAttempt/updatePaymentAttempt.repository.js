import { PaymentAttempt } from '../../models/index.js';

const updatePaymentAttemptRepository = async ({
  providerOrderId,
  providerPaymentId,
  status,
  failureReason,
  paidAt,
  session = null,
}) => {
  if (!providerOrderId) {
    return null;
  }

  const updateFields = {};

  if (providerPaymentId !== undefined) {
    updateFields.providerPaymentId = providerPaymentId;
  }

  if (status !== undefined) {
    updateFields.status = status;
  }

  if (failureReason !== undefined) {
    updateFields.failureReason = failureReason;
  }

  if (paidAt !== undefined) {
    updateFields.paidAt = paidAt;
  }

  if (Object.keys(updateFields).length === 0) {
    return null;
  }

  const filter = { providerOrderId };

  if (status === 'FAILED') {
    filter.status = { $ne: 'SUCCESS' };
  }

  if (status == 'SUCCESS') {
    filter.status = { $in: ['PENDING', 'FAILED'] };
  }

  return PaymentAttempt.findOneAndUpdate(
    filter,
    {
      $set: updateFields,
    },
    {
      returnDocument: 'after',
      runValidators: true,
      ...(session && { session }),
    }
  );
};

export default updatePaymentAttemptRepository;
