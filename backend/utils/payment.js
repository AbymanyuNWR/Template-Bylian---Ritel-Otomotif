const midtransClient = require('midtrans-client');

const snap = new midtransClient.Snap({
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY
});

exports.createTransaction = async (bookingData) => {
    const parameter = {
        transaction_details: {
            order_id: `BOOKING-${bookingData._id}-${Date.now()}`,
            gross_amount: bookingData.totalPrice
        },
        credit_card: {
            secure: true
        },
        customer_details: {
            first_name: bookingData.userName,
            email: bookingData.userEmail,
            phone: bookingData.userPhone
        }
    };

    return await snap.createTransaction(parameter);
};
