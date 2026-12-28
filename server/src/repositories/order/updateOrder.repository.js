import { Order } from '../../models/index.js';

const updateOrderRepository = async (
  orderId,
  updateOrderData,
  session = null,
  expectedStatus = null
) => {
  const filter = {
    _id: orderId,
    isDeleted: false,
  };

  if (expectedStatus) {
    filter.status = expectedStatus;
  } else if (updateOrderData.status === 'CONFIRMED') {
    filter.status = 'PENDING';
  }

  return await Order.findOneAndUpdate(
    filter,
    {
      $set: updateOrderData,
    },
    {
      returnDocument: 'after',
      runValidators: true,
      ...(session && { session }),
    }
  );
};

export default updateOrderRepository;
