import cron from 'node-cron';
import mongoose from 'mongoose';
import { expireStockReservationService } from '../service/stockReservation/index.js';

let isRunning = false;

const startStockReservationExpiryJob = () => {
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
        result = await expireStockReservationService(session);
      });

      console.log(
        `Stock reservation expiry completed. Processed: ${result.processedCount}`
      );
    } catch (error) {
      console.error('Stock reservation expiry job failed:', error);
    } finally {
      try {
        if (session) {
          await session.endSession();
        }
      } catch (cleanupError) {
        console.error(
          'Stock reservation session cleanup failed:',
          cleanupError
        );
      } finally {
        isRunning = false;
      }
    }
  });

  console.log('Stock reservation expiry scheduler started.');
};

export default startStockReservationExpiryJob;
