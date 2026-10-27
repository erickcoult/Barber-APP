const stripe = require("./stripe");

const calculateSplit = (finalPrice, commission) => {
  const professionalAmount = Math.round(
    finalPrice * (commission / 100)
  );

  const appFee = 99;

  const salonAmount =
    finalPrice - professionalAmount - appFee;

  return {
    professionalAmount,
    salonAmount,
    appFee,
  };
};

const transferSplit = async (paymentIntent) => {
  const {
    salonAccountId,
    professionalAccountId,
    salonAmount,
    professionalAmount,
  } = paymentIntent.metadata;

  const sourceTransaction =
    typeof paymentIntent.latest_charge === "string"
      ? paymentIntent.latest_charge
      : paymentIntent.latest_charge?.id;

  if (!sourceTransaction) {
    throw new Error("Payment charge not found");
  }

  await stripe.transfers.create({
    amount: Number(salonAmount),
    currency: "brl",
    destination: salonAccountId,
    transfer_group: paymentIntent.transfer_group,
    source_transaction: sourceTransaction,
  });

  await stripe.transfers.create({
    amount: Number(professionalAmount),
    currency: "brl",
    destination: professionalAccountId,
    transfer_group: paymentIntent.transfer_group,
    source_transaction: sourceTransaction,
  });
};

module.exports = {
  calculateSplit,
  transferSplit,
};