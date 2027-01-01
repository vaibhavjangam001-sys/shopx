import { razorpay } from '../config/index.js';

const fetchRazorpayRefunds = async (paymentId) => {
  return await razorpay.payments.fetchMultipleRefund(paymentId, { count: 100 });
};

export default fetchRazorpayRefunds;
