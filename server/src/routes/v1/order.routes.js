import { Router } from 'express';
import {
  cancelOrderController,
  createOrderController,
  deleteOrderController,
  getOrderByIdController,
  getOrdersController,
  updateOrderController,
} from '../../controllers/order/index.js';
import {
  createOrderValidator,
  deleteOrderValidator,
  getOrderByIdValidator,
  updateOrderValidator,
  orderQueryValidator,
  cancelOrderValidator,
} from '../../validators/order/index.js';
import {
  authenticationMiddleware,
  authorizeMiddleware,
  validationMiddleware,
} from '../../middlewares/index.js';

const orderRouter = Router();

// get orders :-
orderRouter.get(
  '/',
  authenticationMiddleware,
  orderQueryValidator,
  validationMiddleware,
  getOrdersController
);

// get order by id :-
orderRouter.get(
  '/:orderId',
  authenticationMiddleware,
  getOrderByIdValidator,
  validationMiddleware,
  getOrderByIdController
);

// create new order :-
orderRouter.post(
  '/',
  authenticationMiddleware,
  createOrderValidator,
  validationMiddleware,
  createOrderController
);

orderRouter.patch(
  '/:orderId/cancel',
  authenticationMiddleware,
  cancelOrderValidator,
  validationMiddleware,
  cancelOrderController
);

// update order :-
orderRouter.patch(
  '/:orderId',
  authenticationMiddleware,
  updateOrderValidator,
  validationMiddleware,
  updateOrderController
);

// delete order :-
orderRouter.delete(
  '/:orderId',
  authenticationMiddleware,
  authorizeMiddleware('user', 'admin'),
  deleteOrderValidator,
  validationMiddleware,
  deleteOrderController
);

export default orderRouter;
