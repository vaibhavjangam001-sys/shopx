import { ProductVariant } from '../../models/index.js';

const releaseProductVariantStockRepository = (
  productVariantId,
  quantity,
  session = null
) => {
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
