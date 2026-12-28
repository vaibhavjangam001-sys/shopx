const MESSAGES = Object.freeze({
  CATEGORY: {
    CREATED: 'Category created successfully.',
    UPDATED: 'Category updated successfully.',
    DELETED: 'Category deleted successfully.',
    FETCHED: 'Category fetched successfully.',
    FETCHED_ALL: 'Categories fetched successfully.',
    NOT_FOUND: 'Category not found.',
    SLUG_ALREADY_EXISTS: 'Category with this slug already exists.',
    CREATE_FAILED: 'Failed to create category.',
    UPDATE_FAILED: 'Failed to update category.',
    DELETE_FAILED: 'Failed to delete category.',
    HAS_PRODUCTS: 'Cannot delete category because it has associated products.',
  },

  COUPON: {
    CREATED: 'Coupon created successfully.',
    UPDATED: 'Coupon updated successfully.',
    DELETED: 'Coupon deleted successfully.',
    FETCHED: 'Coupon fetched successfully.',
    FETCHED_ALL: 'Coupons fetched successfully.',
    NOT_FOUND: 'Coupon not found.',
    INVALID_DISCOUNT_VALUE: 'Invalid discount value.',
    INVALID_DATE_RANGE: 'Coupon expiry date must be after start date.',
    INVALID_MAX_DISCOUNT:
      'Maximum discount is only valid for percentage coupons.',
    UPDATE_FAILED: 'Failed to update coupon.',
    DELETE_FAILED: 'Failed to delete coupon.',
    IN_ACTIVE: 'Coupon is inactive.',
    NOT_ACTIVATED: 'Coupon is not active yet',
    EXPIRED: 'Coupon has expired.',
    REQUIRED_MINIMUM_AMT: (amount) =>
      `Minimum order amount of ${amount} is required.`,
    USAGE_LIMIT_REACHED: 'Coupon usage limit has been reached.',
    USER_USAGE_LIMIT_REACHED:
      'You have reached the maximum usage limit for this coupon.',
    ALREADY_ASSIGNED: 'Coupon already assigned to this user.',
    ASSIGNED_SUCCESSFULLY: 'Coupon assigned successfully.',
    REVOKE_FAILED: 'Failed to revoke coupon.',
    REVOKED: 'Coupon revoked successfully.',
    NOT_ASSIGNED_TO_USER: 'This coupon is not assigned to you.',
    USAGE_ROLLBACK_FAILED: 'Coupon usage rollback failed.',
    USER_USAGE_ROLLBACK_FAILED: 'User coupon usage rollback failed.',
  },

  PRODUCT: {
    CREATED: 'Product added successfully.',
    UPDATED: 'Product details updated successfully.',
    DELETED: 'Product deleted successfully.',
    FETCHED: 'Product fetched successfully.',
    FETCHED_ALL: 'Products fetched successfully.',
    NOT_FOUND: 'Product not found.',
    SLUG_ALREADY_EXISTS: 'Product with this slug already exists.',
    CREATE_FAILED: 'Failed to create product.',
    UPDATE_FAILED: 'Failed to update product.',
    DELETE_FAILED: 'Failed to delete product.',
    IMAGE_REQUIRED: 'At least one product image is required.',
    DISCOUNT_PRICE_INVALID: 'Discount price must be less than product price.',
  },

  PRODUCT_VARIANT: {
    CREATED: 'Product variant created successfully.',
    VARIANT_ALREADY_EXISTS: 'Product variant SKU already exists.',
    CREATE_FAILED: 'Failed to create product variant.',
    VARIANT_NOT_FOUND: 'Product variant not found.',
    FETCHED: 'Product variant fetched successfully.',
    FETCHED_ALL: 'Product variants fetched successfully.',
    UPDATED: 'Product variant details updated successfully.',
    UPDATE_FAILED: 'Failed to update product variant.',
    DELETE_FAILED: 'Failed to delete product variant.',
    DELETED: 'Product variant deleted successfully.',
    DISCOUNT_PRICE_INVALID:
      'Discount price must be less than product variant price.',
    INVALID_QUANTITY: 'Quantity must be a positive integer and at least 1.',
    INSUFFICIENT_STOCK: 'Insufficient stock.',
    FAILED_TO_INCREASE_STOCK: 'Failed to increase product variant stock.',
    INCREASED: 'Product variant stock increased successfully.',
    DECREASED: 'Product variant stock decreased successfully.',
  },

  CART: {
    ITEM_ADDED: 'Cart item added successfully.',
    FETCHED: 'Cart fetched successfully.',
    NOT_FOUND: 'Cart not found.',
    ITEM_NOT_FOUND: 'Cart item not found.',
    ITEM_UPDATED: 'Cart item updated successfully.',
    CLEARED: 'Cart cleared successfully.',
    SUMMARY_FETCHED: 'Cart summary fetched successfully.',
    EMPTY_CART: 'Cannot create order with an empty cart.',
  },

  WISH_LIST: {
    ITEM_ADDED: 'Product added successfully to wishlist.',
    FETCHED: 'Wishlist fetched successfully.',
    NOT_FOUND: 'Wishlist not found.',
    ITEM_REMOVED: 'Product removed successfully from wishlist.',
    CLEARED: 'Wishlist cleared successfully.',
  },

  AUTH: {
    REGISTER_FAILED: 'Failed to register user.',
    LOGIN_FAILED: 'Invalid email or password.',
    REGISTERED: 'User registered successfully.',
    LOGIN: 'User logged in successfully.',
    EMAIL_ALREADY_EXISTS: 'User with this email already exists.',
    PHONE_ALREADY_EXISTS: 'User with this phone number already exists.',
    UNAUTHORIZED: 'Authentication required.',
    INVALID_ACCESS_TOKEN: 'Invalid or expired access token.',
    INVALID_REFRESH_TOKEN: 'Invalid refresh token.',
    EXPIRED_REFRESH_TOKEN: 'Refresh token expired.',
    LOGOUT_SUCCESS: 'Logged out successfully.',
    REFRESH_TOKEN_SUCCESS: 'Token refreshed successfully.',
    FORBIDDEN: 'You do not have permission to perform this action.',
  },

  USER: {
    NOT_FOUND: 'User not found.',
    DELETE_FAILED: 'Failed to delete user.',
    DELETED: 'User deleted successfully.',
    FETCHED_ALL: 'Users fetched successfully.',
    FETCHED: 'User fetched successfully.',
    NOT_FOUND_BY_PHONE: 'User with this phone number not found.',
  },

  ADDRESS: {
    CREATED: 'Address created successfully.',
    FETCHED_ALL: 'Addresses fetched successfully.',
    ADDRESS_NOT_FOUND: 'Address not found.',
    FETCHED: 'Address fetched successfully.',
    UPDATE_FAILED: 'Failed to update address.',
    UPDATED: 'Address updated successfully.',
    DELETE_FAILED: 'Failed to delete address.',
    DELETED: 'Address deleted successfully.',
    FAILED_TO_UNSET: 'Failed to unset addresses.',
    FAILED_TO_SET: 'Failed to set address as default.',
    SET_SUCCESS: 'Address set as default successfully.',
    INVALID_FIELDS_FOR_UPDATE: 'Invalid fields provided for update.',
    ADDRESS_REQUIRED: 'Shipping address is required.',
  },

  ORDER: {
    CREATED: 'Order created successfully.',
    DELETE_FAILED: 'Failed to delete order.',
    NOT_FOUND: 'Order not found.',
    UPDATE_FAILED: 'Failed to update order.',
    DELETED: 'Order deleted successfully.',
    FETCHED_ALL: 'Orders fetched successfully.',
    FETCHED: 'Order fetched successfully.',
    UPDATED: 'Order updated successfully.',
    PRODUCT_NOT_AVAILABLE: 'One or more products are no longer available.',
    INVALID_DELETE_REQUEST: 'Order cannot be deleted in its current status.',
    INVALID_STATUS: 'Invalid order status transition.',
    INVALID_ORDER_AMOUNT: 'Invalid order amount.',
    CANCEL_FAILED: 'Unable to cancel order.',
    CANCEL_SUCCESS: 'Order cancelled successfully.',
  },

  PAYMENT: {
    CREATED: 'Razorpay order created successfully.',
    FETCHED: 'Payment fetched successfully.',
    SUCCESS: 'Payment webhook processed successfully',
    NOT_FOUND: 'Payment not found.',
    ALREADY_COMPLETED: 'Payment has already been completed.',
    INVALID_SIGNATURE: 'Invalid Razorpay payment signature.',
    VERIFIED: 'Razorpay payment signature verified successfully.',
    INVALID_PAYMENT_DETAILS: 'Razorpay payment details do not match the order.',
    NOT_CAPTURED: 'Razorpay payment has not been captured.',
    UPDATE_FAILED: 'Failed to update payment status.',
    FETCHED_ALL: 'Payments fetched successfully.',
    PAYMENT_RECORD_ALREADY_EXISTS:
      'A payment record already exists for this order.',
  },

  REFUND: {
    NOT_FOUND: 'Refund not found.',
    INVALID_AMOUNT: 'Invalid refund amount.',
    PAYMENT_NOT_SUCCESSFUL: 'Only successful payments can be refunded.',
    PAYMENT_NOT_OWNED: 'You are not authorized to refund this payment.',
    AMOUNT_EXCEEDS_REMAINING:
      'Refund amount exceeds the remaining refundable amount.',
    CREATED: 'Refund request created successfully.',
    FAILED_REFUND: 'Failed to refund.',
  },

  STOCK_RESERVATION: {
    INVALID_QUANTITY: 'Reservation quantity must be a positive integer.',
    FAILED_CREATE: 'Failed to create stock reservation.',
    NOT_FOUND: 'Stock reservation not found.',
    NOT_PENDING: 'Stock reservation is not pending.',
    EXPIRED: 'Stock reservation has expired.',
    FAILED_CONFIRM: 'Stock reservation could not be confirmed.',
    UNABLE_CONFIRM: 'Unable to confirm product variant stock.',
    UNABLE_RELEASE: 'Unable to release product variant stock.',
  },

  RAZORPAY: {
    INVALID_WEBHOOK: 'Invalid webhook signature',
  },

  SERVER: {
    INTERNAL_ERROR: 'Internal server error.',
    EMPTY_SESSION: 'Transaction session is required.',
  },

  VALIDATION: {
    FAILED: 'Validation failed.',
  },

  DATABASE: {
    DUPLICATE_VALUE: 'Duplicate value already exists.',
  },
});

export default MESSAGES;
