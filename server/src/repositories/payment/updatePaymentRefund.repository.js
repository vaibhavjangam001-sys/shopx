import { Payment } from '../../models/index.js';

const updatePaymentRefundRepository = async (
  paymentId,
  refundAmount,
  session = null
) => {
  return await Payment.findOneAndUpdate(
    {
      _id: paymentId,
      status: 'SUCCESS',
      $expr: {
        $lte: [
          {
            $add: [{ $ifNull: ['$refundedAmount', 0] }, refundAmount],
          },
          '$amount',
        ],
      },
    },
    [
      {
        $set: {
          refundedAmount: {
            $add: [{ $ifNull: ['$refundedAmount', 0] }, refundAmount],
          },
        },
      },
      {
        $set: {
          status: {
            $cond: [
              { $eq: ['$refundedAmount', '$amount'] },
              'REFUNDED',
              'SUCCESS',
            ],
          },

          refundedAt: {
            $cond: [
              {
                $eq: ['$refundedAmount', '$amount'],
              },
              '$$NOW',
              '$refundedAt',
            ],
          },
        },
      },
    ],
    {
      returnDocument: 'after',
      updatePipeline: true,
      ...(session && { session }),
    }
  );
};

export default updatePaymentRefundRepository;
