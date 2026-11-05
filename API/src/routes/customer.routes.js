const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const stripe = require("../services/stripe");
const Customer = require("../models/customer");
const SalonCustomer = require('../models/relationship/salonCustomer')

router.post("/", async (req, res) => {
  const db = mongoose.connection;
  const session = await db.startSession();
  session.startTransaction();

  try {
    const { customer, salonId } = req.body;

    let newCustomer = null;

    const existingCustomer = await Customer.findOne({
      $or: [
        { email: customer.email },
        { phone: customer.phone },
      ],
    });

    // If not exist
    if (!existingCustomer) {

      // Create Stripe Customer
      const stripeCustomer = await stripe.customers.create({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
      });

      // Create Customer
      newCustomer = await new Customer({
        ...customer,
        stripeCustomerId: stripeCustomer.id,
      }).save({ session });
    }


    // Relationship
    const customerId = existingCustomer
      ? existingCustomer._id
      : newCustomer._id;



    // Verify if the relationship with the salon exists
    const existingRelationship = await SalonCustomer.findOne({
      salonId,
      customerId,
      status: { $ne: "D" },
    });

    // If not linked
    if (!existingRelationship) {
      await new SalonCustomer({
        salonId,
        customerId,
      }).save({ session });
    }

    // If the relationship exists and is inactive
    if (existingRelationship && existingRelationship.status === "I") {
      await SalonCustomer.findOneAndUpdate(
        {
          salonId,
          customerId,
        },
        { status: 'A', },
        { session, }
      );
    }
    await session.commitTransaction();
    session.endSession();

    // Customer and relationship already exist
    if (existingCustomer && existingRelationship) {
      return res.json({
        error: true,
        message: "Customer already registered!",
      });
    }

    return res.json({
      error: false
    });
  } catch (err) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    session.endSession();

    return res.json({
      error: true,
      message: err.message,
    });
  }
});

router.post('/filter', async (req, res) => {
  try {

    const customers = await Customer.find(req.body.filters);
    res.json({ error: false, customers })

  } catch (err) {
    res.json({ error: true, message: err.message });
  }
});

router.get("/salon/:salonId", async (req, res) => {
  try {
    const { salonId } = req.params;

    const customers = await SalonCustomer.find({
      salonId,
      status: { $ne: "D" },
    })
      .populate("customerId")
      .select("customerId createdAt");

    res.json({
      error: false,
      customers: customers.map((link) => ({
        ...link.customerId._doc,
        linkId: link._id,
        createdAt: link.createdAt,
      })),
    });

  } catch (err) {
    res.json({
      error: true,
      message: err.message,
    });
  }
});

router.delete('/link/:id', async (req, res) => {
  try {
    await SalonCustomer.findByIdAndUpdate(req.params.id, { status: 'D' })

    res.json({ error: false });
  } catch (err) {
    res.json({ error: true, message: err.message });
  }
});


module.exports = router;