const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start | ${new Date().toISOString()} | trackingId=${trackingId} | destination=${destinationCity} | email=${email}`
    );

    await delay(2000);

    console.log(
      `[NOTIFY] done  | ${new Date().toISOString()} | trackingId=${trackingId} | SMS sent to ${email}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error | ${new Date().toISOString()} | ${err.message}`);
  }
});
