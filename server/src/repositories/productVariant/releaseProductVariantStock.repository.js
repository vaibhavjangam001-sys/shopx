import { ProductVariant } from '../../models/index.js';

const releaseProductVariantStockRepository = (
  productVariantId,
  quantity,
  session = null
) => {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('Quantity must be a positive integer.');
  }

  return ProductVariant.findOneAndUpdate(
    {
      _id: productVariantId,
      reservedStock: { $gte: quantity },
    },
    {
      $inc: {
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

export default releaseProductVariantStockRepository;
