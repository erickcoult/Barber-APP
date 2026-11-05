const express = require('express');
const router = express.Router();
const Salon = require('../models/salon');
const Service = require('../models/service');
const stripe = require("../services/stripe");
const turf = require('@turf/turf');

router.post("/", async (req, res) => {
  try {
    const salonData = req.body;

    // Create Stripe connected account
    const stripeAccount = await stripe.v2.core.accounts.create({
      contact_email: salonData.email,
      display_name: salonData.name,

      dashboard: "express",

      identity: {
        country: "br",
        entity_type: "company",
      },

      configuration: {
        merchant: {
          capabilities: {
            card_payments: {
              requested: true,
            },
          },
        },

        recipient: {
          capabilities: {
            stripe_balance: {
              stripe_transfers: {
                requested: true,
              },
            },
          },
        },
      },

      defaults: {
        currency: "brl",

        responsibilities: {
          fees_collector: "application",
          losses_collector: "application",
        },
      },

      include: [
        "configuration.merchant",
        "configuration.recipient",
        "identity",
        "requirements",
      ],
    });

    // Create Salon
    const salon = await new Salon({
      ...salonData,
      stripeAccountId: stripeAccount.id,
    }).save();

    // Create Stripe onboarding link
    const accountLink = await stripe.v2.core.accountLinks.create({
      account: stripeAccount.id,

      use_case: {
        type: "account_onboarding",

        account_onboarding: {
          configurations: ["recipient", "merchant"],
          refresh_url: "https://example.com/stripe/refresh",
          return_url: "https://example.com/stripe/return",
        },
      },
    });

    return res.json({
      error: false,
      salon,
      onboardingUrl: accountLink.url,
    });
  } catch (err) {
    return res.json({
      error: true,
      message: err.message,
    });
  }
});

router.get('/service/:salonId', async(req, res) => {
    try {
        const { salonId } = req.params;

        const service = await Service.find({
            salonId,
            status: 'A'
        }).select('_id title');

        res.json({
            service: service.map((s) => ({
                label: s.title,
                value: s._id
            })),
        });
    } catch(err) {
        res.json({ error: true, message: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const salon = await Salon.findById(req.params.id)
            .select('cover name address.city geo.coordinates phone');

        
        const distance = turf.distance(
            turf.point(salon.geo.coordinates),
            turf.point([-47.20038716239653, -23.075303854663254])
        ).toFixed(2);

        res.json({ error: false, salon, distance: `${distance} km` });
    } catch (err) {
        res.json({ error: true, message: err.message });
    }
});

module.exports = router;