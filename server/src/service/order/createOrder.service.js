import mongoose from 'mongoose';
import crypto from 'crypto';

import { ApiError } from '../../utils/index.js';
import { HTTP_STATUS, MESSAGES } from '../../constants/index.js';
import {
  clearCartRepository,
  getCartByUserIdRepository,
} from '../../repositories/cart/index.js';
import { getProductVariantByIdRepository } from '../../repositories/productVariant/index.js';
import { createStockReservationService } from '../stockReservation/index.js';
import { getAddressByIdRepository } from '../../repositories/address/index.js';
import { createOrderRepository } from '../../repositories/order/index.js';
import {
  redeemCouponService,
  validateCouponService,
} from '../../service/coupon/index.js';

const createOrderService = async (userId, orderData) => {
  const session = await mongoose.startSession();

  try {
    let createdOrder;

    await session.withTransaction(async () => {
      const cart = await getCartByUserIdRepository(userId, session);

      if (!cart || !cart.items?.length) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, MESSAGES.CART.EMPTY_CART);
      }

      const address = await getAddressByIdRepository(
        userId,
        orderData.addressId,
        session
      );

      if (!address) {
        throw new ApiError(
          HTTP_STATUS.NOT_FOUND,
          MESSAGES.ADDRESS.ADDRESS_NOT_FOUND
        );
      }

      const orderItems = [];

      let subTotal = 0;

      for (const cartItem of cart.items) {
        const variant = await getProductVariantByIdRepository(
          cartItem.productVariant,
          session
        );

        if (!variant) {
          throw new ApiError(
            HTTP_STATUS.NOT_FOUND,
            `Product variant ${cartItem.productVariant} not found.`
          );
        }

        if (!Number.isInteger(cartItem.quantity) || cartItem.quantity <= 0) {
          throw new ApiError(
            HTTP_STATUS.BAD_REQUEST,
            `Invalid quantity for ${variant.sku}.`
          );
        }

        const availableStock = variant.stock - (variant.reservedStock ?? 0);

        if (availableStock < cartItem.quantity) {
          throw new ApiError(
            HTTP_STATUS.CONFLICT,
            MESSAGES.PRODUCT_VARIANT.INSUFFICIENT_STOCK
          );
        }

        const price = variant.price;
        const itemTotal = price * cartItem.quantity;

        subTotal += itemTotal;

        orderItems.push({
          product: variant.product._id,
          productVariant: variant._id,
          productName: variant.product.productName,
          sku: variant.sku,
          quantity: cartItem.quantity,
          price,
          totalPrice: itemTotal,
        });
      }

      let couponDetails = null;

      if (orderData.couponCode) {
        couponDetails = await validateCouponService(
          orderData.couponCode,
          userId,
          session
        );
      }

      const shippingCharge = subTotal >= 1000 ? 0 : 50;

      const discountAmount = couponDetails ? couponDetails.discountAmount : 0;

      const totalAmount = Number(
        (subTotal + shippingCharge - discountAmount).toFixed(2)
      );

      const orderNumber = `ORD-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

      const newOrderData = {
        orderNumber,
        user: userId,
        items: orderItems,

        shippingAddress: {
          address: address._id,
          snapshot: {
            fullName: address.fullName,
            phone: address.phone,
            addressLine1: address.addressLine1,
            addressLine2: address.addressLine2,
            city: address.city,
            state: address.state,
            postalCode: address.postalCode,
            country: address.country,
          },
        },

        subtotal: subTotal,
        shippingFee: shippingCharge,
        discount: discountAmount,
        coupon: couponDetails ? couponDetails.couponId : null,
        couponCode: couponDetails ? couponDetails.couponCode : null,
        totalAmount,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      };

      createdOrder = await createOrderRepository(newOrderData, session);

      if (!createdOrder) {
        throw new ApiError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR,
          MESSAGES.ORDER.CREATE_FAILED
        );
      }

      if (couponDetails) {
        await redeemCouponService(
          couponDetails.couponId,
          userId,
          couponDetails.perUserLimit,
          session
        );
      }

      for (const cartItem of cart.items) {
        await createStockReservationService(
          createdOrder._id,
          userId,
          cartItem.productVariant,
          cartItem.quantity,
          session
        );
      }

      const clearedCart = await clearCartRepository(cart._id, session);

      if (!clearedCart) {
        throw new ApiError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR,
          MESSAGES.CART.CLEAR_FAILED
        );
      }
    });

    return createdOrder;
  } finally {
    await session.endSession();
  }
};

export default createOrderService;
