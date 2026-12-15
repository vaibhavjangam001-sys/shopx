import { Payment } from '../../models/index.js';

const getPaymentByIdRepository = async (paymentId, session = null) => {
  return await Payment.findById(paymentId)
    .populate('user')
    .populate('order')
    .session(session);
};

export default getPaymentByIdRepository;
