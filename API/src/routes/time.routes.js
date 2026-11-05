const express = require('express');
const _ = require('lodash');
const router = express.Router();


const Time = require('../models/time');
const ProfessionalService = require("../models/relationship/professionalService");


router.post('/', async(req,res) =>{
    try{
        const time = await new Time(req.body).save();
        res.json({time})

    }catch (err){ res.json({error: true, message: err.message});}
});

router.get('/salon/:salonId', async(req, res)=>{
    try{

        const{salonId} = req.params;

        const times = await Time.find({
            salonId,
        })

        res.json({times});

    }catch(err) {
        res.json({error: true, message: err.message})
    }
})


router.put('/:timeId', async(req, res)=>{
    try{

        const{timeId} = req.params;
        const time = req.body;

        await Time.findByIdAndUpdate(
            timeId, 
            time
        )

        res.json({error: false});

    }catch(err) {
        res.json({error: true, message: err.message})
    }
})

router.post('/professionals', async(req, res) => {
    try {

        const professionalService = await ProfessionalService.find({

            serviceId: { $in: req.body.specialties},
            status: 'A'
        })
        .populate('professionalId', 'name')
        .select('professionalId -_id');

        //Remove all professionalId is equal 
        const listProfessional = _.uniqBy(professionalService, (link)=> link.professionalId._id.toString()).map(link => ({
            label: link.professionalId.name, 
            value: link.professionalId._id,
        }));


        res.json({
            erro: false, listProfessional
        });
    } catch(err) {
        res.json({ error: true, message: err.message });
    }
});

router.delete('/:timeId', async(req, res)=>{
     try{
        const {timeId} = req.params;

        await Time.findByIdAndDelete(timeId);


        res.json({error: false});

    }catch(err) {
        res.json({error: true, message: err.message})
    }
})

module.exports = router;