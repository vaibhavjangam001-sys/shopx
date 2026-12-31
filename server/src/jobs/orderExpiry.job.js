import cron from 'node-cron';
import mongoose from 'mongoose';
import { expirePendingOrdersService } from '../service/order/index.js';

let isRunning = false;

const startOrderExpiryJob = () => {
  cron.schedule('* * * * *', async () => {
    if (isRunning) {
      return;
    }

    isRunning = true;

    let session = null;

    try {
      session = await mongoose.startSession();

      let result;

      await session.withTransaction(async () => {
        result = await expirePendingOrdersService(session);
      });

      console.log(
        `Order expiry completed. Processed: ${result.processedCount}`
      );
    } catch (error) {
      console.error('Order expiry job failed:', error);
    } finally {
      try {
        if (session) {
          await session.endSession();
        }
      } catch (cleanupError) {
        console.error('Order expiry session cleanup failed:', cleanupError);
      } finally {
        isRunning = false;
      }
    }
  });

  console.log('Order expiry scheduler started.');
};

export default startOrderExpiryJob;
