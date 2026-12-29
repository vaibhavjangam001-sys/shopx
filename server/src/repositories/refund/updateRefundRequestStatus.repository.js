import { Refund } from '../../models/index.js';

const updateRefundRequestStatusRepository = async (
  refundId,
  expectedStatus,
  updateData,
  session = null
) => {
  return Refund.findOneAndUpdate(
    {
      _id: refundId,
      requestStatus: expectedStatus,
    },
    {
      $set: {
        updateData,
      },
    },
    {
      returnDocument: 'after',
      runValidators: true,
      ...(session && { session }),
    }
  );
};

export default updateRefundRequestStatusRepository;
