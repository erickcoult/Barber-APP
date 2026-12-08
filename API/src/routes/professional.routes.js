const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const stripe = require("../services/stripe");

const Professional = require("../models/professional");
const SalonProfessional = require("../models/relationship/salonProfessional");
const ProfessionalService = require("../models/relationship/professionalService");
const salonProfessional = require("../models/relationship/salonProfessional");

router.post("/", async (req, res) => {
  const db = mongoose.connection;
  const session = await db.startSession();
  session.startTransaction();

  try {
    const { professional, salonId } = req.body;

    let newProfessional = null;
    let onboardingUrl = null;

    const existingProfessional = await Professional.findOne({
      $or: [
        { email: professional.email },
        { phone: professional.phone },
      ],
    });

    // If not exist
    if (!existingProfessional) {
      // Create Stripe connected account
      const stripeAccount = await stripe.v2.core.accounts.create({
        contact_email: professional.email,
        display_name: professional.name,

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

      // Create Professional
      newProfessional = await new Professional({
        ...professional,
        stripeAccountId: stripeAccount.id,
      }).save({ session });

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

      onboardingUrl = accountLink.url;
    }

    // Relationship
    const professionalId = existingProfessional
      ? existingProfessional._id
      : newProfessional._id;

    // Verify if the relationship with the salon exists
    const existingRelationship = await SalonProfessional.findOne({
      salonId,
      professionalId,
      status: { $ne: "D" },
    });

    // If not linked
    if (!existingRelationship) {
      await new SalonProfessional({
        salonId,
        professionalId,
        status: professional.link,
      }).save({ session });
    }

    // If the relationship exists and is inactive
    if (existingRelationship && existingRelationship.status === "I") {
      await SalonProfessional.findOneAndUpdate(
        {
          salonId,
          professionalId,
        },
        {
          status: professional.link,
        },
        {
          session,
        }
      );
    }

    // Relationship with specialties
    if (professional.specialties) {
      await ProfessionalService.insertMany(
        professional.specialties.map((serviceId) => ({
          serviceId,
          professionalId,
        })),
        { session }
      );
    }

    await session.commitTransaction();
    session.endSession();

    // Professional and relationship already exist
    if (existingProfessional && existingRelationship) {
      return res.json({
        error: true,
        message: "Professional already registered!",
      });
    }

    return res.json({
      error: false,
      professional: newProfessional,
      onboardingUrl,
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


// Getting onboarding link
router.get("/onboarding/:id", async (req, res) => {
  try {
    const professional = await Professional.findById(req.params.id);

    if (!professional) {
      return res.json({
        error: true,
        message: "Professional not found",
      });
    }

    const accountLink = await stripe.v2.core.accountLinks.create({
      account: professional.stripeAccountId,

      use_case: {
        type: "account_onboarding",

        account_onboarding: {
          configurations: ["recipient", "merchant"],

          collection_options: {
            fields: "eventually_due",
          },

          refresh_url: "https://example.com/stripe/refresh",
          return_url: "https://example.com/stripe/return",
        },
      },
    });

    return res.json({
      error: false,
      onboardingUrl: accountLink.url,
    });
  } catch (err) {
    return res.json({
      error: true,
      message: err.message,
    });
  }
});


router.put("/:professionalId", async (req, res) => {
  try {
    const { link, linkId, specialties } = req.body;
    const { professionalId } = req.params;

    //Link
    await SalonProfessional.findByIdAndUpdate(linkId, {status: link});

    //Specialties
    await ProfessionalService.deleteMany({
      professionalId,
    });

    await ProfessionalService.insertMany(
  specialties.map((serviceId) => ({
    serviceId,
    professionalId,
  }))
);

    return res.json({
      error: false,
    });

    
  } catch (err) {
    return res.json({
      error: true,
      message: err.message,
    });
  }
});


router.delete('/link/:id', async (req, res) =>{
  try{
    await salonProfessional.findByIdAndUpdate(req.params.id, {status: 'D'})

    res.json({error: false});
  }catch(err){
    res.json({error: true, message: err.message});
  }
});


router.post('/filter', async(req, res) =>{
  try{

    const professionals = await Professional.find(req.body.filters);
    res.json({error: false, professionals })

  }catch(err){
    res.json({error: true, message: err.message});
  }
});


router.get('/salon/:salonId', async (req, res) =>{
  try{

    const {salonId} = req.params;
    let listProfessional = [];

    const salonProfessional = await SalonProfessional.find({salonId,
      status: { $ne: 'D'},
    }).populate({path: 'professionalId', select: '-password -stripeAccountId'}).select('professionalId createdAt status');

    

    for(let link of salonProfessional){
      const specialties = await ProfessionalService.find({
        professionalId: link.professionalId._id
      });


      listProfessional.push({
      ...link._doc,
      specialties: specialties.map(
        (specialtie) => specialtie.serviceId
      ),
    });
    }

    res.json({
      error: false,
      professionals: listProfessional.map((link)=> ({
        ...link.professionalId._doc,
        linkId: link._id,
        link: link.status,
        specialties: link.specialties,
        createdAt: link.createdAt,
      }))
    })
    
  }catch(err){
    res.json({error: true, message: err.message});
  }
})


module.exports = router;