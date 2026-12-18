import { PaymentAttempt } from '../../models/index.js';

const getPaymentAttemptByProviderOrderIdRepository = (
  providerOrderId,
  session = null
) => {
  return PaymentAttempt.findOne({ providerOrderId }).session(session);
};

export default getPaymentAttemptByProviderOrderIdRepository;
