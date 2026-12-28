import { Refund } from '../../models/index.js';

const claimRefundRequestRepository = (
  refundId,
  currentTime = new Date(),
  session = null
) => {
  return Refund.findOneAndUpdate(
    {
      _id: refundId,
      status: 'PENDING',
      requestStatus: 'NOT_STARTED',
      providerRefundId: null,
    },
    {
      $set: {
        requestStatus: 'PROCESSING',
        requestStartedAt: currentTime,
      },
    },
    {
      returnDocument: 'after',
      runValidators: true,
      ...(session && { session }),
    }
  );
};

export default claimRefundRequestRepository;
