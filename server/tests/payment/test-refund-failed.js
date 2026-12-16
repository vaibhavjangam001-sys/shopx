import 'dotenv/config';
import crypto from 'crypto';

const webhookUrl =
  'https://vista-outage-pester.ngrok-free.dev/api/v1/payments/webhook';

const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

if (!webhookSecret) {
  throw new Error('RAZORPAY_WEBHOOK_SECRET is missing in .env');
}

const webhookPayload = {
  event: 'refund.failed',
  payload: {
    refund: {
      entity: {
        id: 'test_refund_failed_001',
        payment_id: 'pay_TvkrGmLlR0jpBE',
        amount: 500000,
        currency: 'INR',
        status: 'failed',
        error_description: 'Synthetic refund failure test',
      },
    },
  },
};

const rawBody = JSON.stringify(webhookPayload);

const signature = crypto
  .createHmac('sha256', webhookSecret)
  .update(rawBody)
  .digest('hex');

const response = await fetch(webhookUrl, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Razorpay-Signature': signature,
  },
  body: rawBody,
});

console.log('HTTP Status:', response.status);
console.log('Response:', await response.text());
