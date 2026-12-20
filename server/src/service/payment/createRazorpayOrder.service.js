import mongoose from 'mongoose';

import { ApiError, createRazorpayOrder } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';

import {
  createPaymentRepository,
  getPaymentByOrderId,
  updatePaymentOrderRepository,
} from '../../repositories/payment/index.js';
import { createPaymentAttemptRepository } from '../../repositories/paymentAttempt/index.js';

import { getOrderByIdRepository } from '../../repositories/order/index.js';
import { getStockReservationsByOrderIdRepository } from '../../repositories/stockReservation/index.js';

const createRazorpayOrderService = async (userId, orderId) => {
  const order = await getOrderByIdRepository(userId, orderId);

  if (!order) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, MESSAGES.ORDER.NOT_FOUND);
  }

  if (order.status !== 'PENDING') {
    throw new ApiError(HTTP_STATUS.CONFLICT, MESSAGES.ORDER.INVALID_STATUS);
  }

  if (!Number.isFinite(order.totalAmount) || order.totalAmount <= 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      MESSAGES.ORDER.INVALID_ORDER_AMOUNT
    );
  }

  const reservations = await getStockReservationsByOrderIdRepository(order._id);

  const currentTime = new Date();

  if (
    !reservations.length ||
    reservations.some(
      (reservation) =>
        reservation.status !== 'PENDING' || reservation.expiresAt <= currentTime
    )
  ) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      MESSAGES.STOCK_RESERVATION.EXPIRED
    );
  }

  const existingPayment = await getPaymentByOrderId(order._id);

  if (['SUCCESS', 'REFUNDED'].includes(existingPayment?.status)) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      MESSAGES.PAYMENT.ALREADY_COMPLETED
    );
  }

  const amountInPaise = Math.round(order.totalAmount * 100);

  const razorpayOrder = await createRazorpayOrder({
    amount: amountInPaise,
    receipt: `ShopX_${order.orderNumber}_${Date.now()}`,
    notes: {
      shopxOrderId: order._id.toString(),
      shopxOrderNo: order.orderNumber,
      userId: userId.toString(),
    },
  });

  const session = await mongoose.startSession();

  let payment;

  try {
    await session.withTransaction(async () => {
      if (existingPayment) {
        payment = await updatePaymentOrderRepository(
          existingPayment._id,
          razorpayOrder.id,
          order.totalAmount,
          'INR',
          session
        );

        if (!payment) {
          throw new ApiError(
            HTTP_STATUS.CONFLICT,
            MESSAGES.PAYMENT.PAYMENT_RECORD_ALREADY_EXISTS
          );
        }
      } else {
        payment = await createPaymentRepository(
          {
            order: order._id,
            user: userId,
            provider: 'RAZORPAY',
            providerOrderId: razorpayOrder.id,
            amount: order.totalAmount,
            currency: 'INR',
            status: 'CREATED',
          },
          session
        );
      }

      await createPaymentAttemptRepository(
        {
          payment: payment._id,
          providerOrderId: razorpayOrder.id,
          status: 'PENDING',
        },
        session
      );
    });
  } finally {
    await session.endSession();
  }

  return {
    paymentId: payment._id,
    shopxOrderId: order._id,
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
  };
};

export default createRazorpayOrderService;
