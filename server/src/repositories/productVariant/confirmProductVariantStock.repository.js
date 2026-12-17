import { ProductVariant } from '../../models/index.js';

const confirmProductVariantStockRepository = (
  productVariantId,
  quantity,
  session = null
) => {
  return ProductVariant.findOneAndUpdate(
    {
      _id: productVariantId,
      reservedStock: { $gte: quantity },
      stock: { $gte: quantity },
    },
    {
      $inc: {
        stock: -quantity,
        reservedStock: -quantity,
      },
    },
    {
      returnDocument: 'after',
      runValidators: true,
      session,
    }
  );
};

export default confirmProductVariantStockRepository;
