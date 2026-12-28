import { Refund } from '../../models/index.js';

const getRefundByIdempotencyKeyRepository = (
  idempotencyKey,
  session = null
) => {
  return Refund.findOne({ idempotencyKey }).session(session);
};

export default getRefundByIdempotencyKeyRepository;
