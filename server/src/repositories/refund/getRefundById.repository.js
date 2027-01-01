import { Refund } from '../../models/index.js';

const getRefundByIdRepository = (refundId, session = null) => {
  return Refund.findById(refundId).session(session);
};

export default getRefundByIdRepository;
