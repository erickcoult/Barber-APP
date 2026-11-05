const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const stripe = require("../services/stripe");
const moment = require("moment");
const _ = require('lodash')
const { calculateSplit, transferSplit } = require("../services/splitPayment");

const Customer = require("../models/customer");
const Salon = require("../models/salon");
const Service = require("../models/service");
const Professional = require("../models/professional");
const Appointment = require("../models/appointment");
const Time = require("../models/time");
const Util = require("../services/util");


router.post('/', async (req, res) => {
    const db = mongoose.connection;
    const session = await db.startSession();
    session.startTransaction();

    try {
        const { customerId, salonId, serviceId, professionalId, date } = req.body;


        //Recovery---------
        const customer = await Customer.findById(customerId).select('name stripeCustomerId');
        const salon = await Salon.findById(salonId).select('stripeAccountId');
        const service = await Service.findById(serviceId).select('price title commission');
        const professional = await Professional.findById(professionalId).select('stripeAccountId');

        if (!customer || !salon || !service || !professional) {
            throw new Error("Customer, salon, service or professional not found");
        }


        const finalPrice = Math.round(service.price * 100);
        const { professionalAmount, salonAmount, appFee } = calculateSplit(
            finalPrice,
            service.commission
        );

        const appointmentId = new mongoose.Types.ObjectId();


        //Create payment-------
        const paymentIntent = await stripe.paymentIntents.create({
            amount: finalPrice,
            currency: "brl",
            customer: customer.stripeCustomerId,
            description: service.title,
            transfer_group: `appointment_${appointmentId}`,

            metadata: {
                appointmentId: appointmentId.toString(),
                salonAccountId: salon.stripeAccountId,
                professionalAccountId: professional.stripeAccountId,
                salonAmount,
                professionalAmount,
                appFee,
            },

            payment_method: "pm_card_visa",
            payment_method_types: ["card"],
            confirm: true,
        });

        if (paymentIntent.status !== "succeeded") {
            throw new Error(`Payment not completed (status: ${paymentIntent.status})`);
        }


        //await transferSplit(paymentIntent);   após finalizar o projeto
        // fazer um validador de horario disponivel, caso, durante a reserva de horario, ja nao tenha sido ocupado o horario


        const appointment = await new Appointment({
            _id: appointmentId,
            salonId,
            customerId,
            serviceId,
            professionalId,
            date,
            commission: service.commission,
            value: service.price,
            transactionId: paymentIntent.id,
        }).save({ session });

        await session.commitTransaction();
        session.endSession();

        return res.json({
            error: false,
            appointment,
            paymentSplit: {
                appReceives: appFee / 100,
                salonReceives: salonAmount / 100,
                professionalReceives: professionalAmount / 100,
            },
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

        const { range, salonId } = req.body;

        const appointments = await Appointment.find({
            salonId,
            date: {
                $gte: moment(range.start).startOf('day'),
                $lte: moment(range.end).endOf('day'),
            }
        }).populate([
            { path: 'serviceId', select: 'title duration' },
            { path: 'professionalId', select: 'name' },
            { path: 'customerId', select: 'name' },
        ])

        res.json({ error: false, appointments })
    } catch (err) {
        res.json({ error: true, message: err.message })
    }
})

router.post('/days-available', async (req, res) => {
    try {

        const { date, salonId, serviceId } = req.body;
        const times = await Time.find({ salonId });
        const service = await Service.findById(serviceId).select('duration');

        let schedule = [];
        let professionals = [];
        let lastDay = moment(date);

        //Duration of service
        const minutes = moment.utc(service.duration).format('HH:mm')

        const serviceMinutes = Util.hourToMinutes(minutes);

        const serviceSlots = Util.sliceMinutes(
            service.duration,
            moment(service.duration).add(serviceMinutes, 'minutes'),
            Util.SLOT_DURATION
        ).length;

        for (let i = 0; i < 365 && schedule.length < 7; i++) {
            const slotAvailable = times.filter(time => {
                //verify day week
                const dayWeekAvailable = time.days.includes(moment(lastDay).day());

                //verify specialties available
                const serviceAvailable = time.specialties.includes(serviceId);

                return dayWeekAvailable && serviceAvailable
            });

            // all professionals available at these times

            if (slotAvailable.length > 0) {

                let allTimesAvailable = {};


                for (let slot of slotAvailable) {
                    for (let professionalId of slot.professional) {
                        if (!allTimesAvailable[professionalId]) {
                            allTimesAvailable[professionalId] = []
                        }

                        allTimesAvailable[professionalId] = [
                            ...allTimesAvailable[professionalId],
                            ...Util.sliceMinutes(
                                Util.mergeDateTime(lastDay, slot.start),
                                Util.mergeDateTime(lastDay, slot.end),
                                Util.SLOT_DURATION
                            )
                        ];
                    }
                }

                // Verify each professional's availability for the day
                for (let professionalId of Object.keys(allTimesAvailable)) {
                    //Recovery Appointment
                    const appointment = await Appointment.find({
                        professionalId,
                        date: {
                            $gte: moment(lastDay).startOf('day'),
                            $lte: moment(lastDay).endOf('day'),
                        },
                    })
                        .select('date serviceId -_id')
                        .populate('serviceId', 'duration');

                    //Recover appointment time
                    let OccupiedTimes = appointment.map(appointment => ({
                        start: moment(appointment.date),
                        end: moment(appointment.date).add(
                            Util.hourToMinutes(
                                moment.utc(appointment.serviceId.duration).format("HH:mm")
                            ),
                            "minutes"
                        ),
                    }));

                    //Recover all slots between appointments
                    OccupiedTimes = OccupiedTimes.map(time => Util.sliceMinutes(
                        time.start,
                        time.end,
                        Util.SLOT_DURATION
                    )
                    ).flat();


                    //Remove all slots Occupied
                    let timesAvailable = Util.splitByValue(allTimesAvailable[professionalId].map((timeAvailable) => {
                        return OccupiedTimes.includes(timeAvailable) ? '-' : timeAvailable;
                    }
                    ), '-'
                    ).filter(space => space.length > 0)

                    //Verify the slots has enough slot
                    timesAvailable = timesAvailable.filter((times) => times.length >= serviceSlots
                    );

                    //Check if the times inside of slots have enough space
                    timesAvailable = timesAvailable.map((slot) =>
                        slot.filter(
                            (time, index) => slot.length - index >= serviceSlots)
                    ).flat();

                    //Format time in step of 2
                    timesAvailable = _.chunk(timesAvailable, 2)


                    //Remove Professional if there isn't space
                    if (timesAvailable.length == 0) {
                        allTimesAvailable = _.omit(allTimesAvailable, professionalId);
                    } else {
                        allTimesAvailable[professionalId] = timesAvailable
                    }
                }

                //Verify if there is professional this days

                const totalProfessional = Object.keys(allTimesAvailable).length;

                if (totalProfessional > 0) {
                    professionals.push(Object.keys(allTimesAvailable))
                    schedule.push({
                        [lastDay.format('YYYY-MM-DD')]: allTimesAvailable,
                    });
                }


            }
            lastDay = lastDay.add(1, 'day');
        }

        //Recovery information about professionals
        professionals = _.uniq(professionals.flat());
        professionals = await Professional.find({
            _id: {$in: professionals},
        }).select('name');

        console.log("Professionals found:", professionals);

        professionals = professionals.map(c => ({
            ...c._doc,
            name: c.name.split(' ')[0],
        }))



        res.json({
            error: false,
            professionals,
            schedule,

        });
    } catch (err) {
        res.json({ erro: true, message: err.message })
    }
})

module.exports = router;