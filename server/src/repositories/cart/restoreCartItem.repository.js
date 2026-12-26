import { Cart } from '../../models/index.js';

const restoreCartItemRepository = async (
  userId,
  orderItems,
  session = null
) => {
  let cart = await Cart.findOne({ user: userId }).session(session);

  if (!cart) {
    const [newCart] = await Cart.create(
      [
        {
          user: userId,
          items: orderItems.map((item) => ({
            productVariant: item.productVariant,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      ],
      { session }
    );

    return newCart;
  }

  for (const orderItem of orderItems) {
    const existingItem = cart.items.find(
      (item) =>
        item.productVariant.toString() === orderItem.productVariant.toString()
    );

    if (existingItem) {
      existingItem.quantity += orderItem.quantity;
    } else {
      cart.items.push({
        productVariant: orderItem.productVariant,
        quantity: orderItem.quantity,
        price: orderItem.price,
      });
    }
  }

  return cart.save({ session });
};

export default restoreCartItemRepository;
