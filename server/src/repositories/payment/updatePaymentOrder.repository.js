import { Payment } from '../../models/index.js';

const updatePaymentOrderRepository = (
  paymentId,
  providerOrderId,
  amount,
  currency = 'INR',
  session = null
) => {
  return Payment.findOneAndUpdate(
    {
      _id: paymentId,
      status: { $in: ['CREATED', 'PENDING', 'FAILED'] },
    },
    {
      $set: {
        providerOrderId,
        amount,
        currency,
        status: 'CREATED',
        providerPaymentId: null,
        failureReason: null,
        paidAt: null,
      },
    },
    {
      returnDocument: 'after',
      runValidators: true,
      ...(session && { session }),
    }
  );
};

export default updatePaymentOrderRepository;
