import { ProductVariant } from '../../models/index.js';

const reserveProductVariantStockRepository = (
  productVariantId,
  quantity,
  session = null
) => {
  return ProductVariant.findOneAndUpdate(
    {
      _id: productVariantId,
      isDeleted: false,
      isActive: true,

      $expr: {
        $gte: [{ $subtract: ['$stock', '$reservedStock'] }, quantity],
      },
    },
    {
      $inc: {
        reservedStock: quantity,
      },
    },
    {
      returnDocument: 'after',
      runValidators: true,
      session,
    }
  );
};

export default reserveProductVariantStockRepository;
