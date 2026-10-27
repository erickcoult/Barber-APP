import types from './types'
import {produce} from 'immer'

const INITIAL_STATE = {
    appointments: [],
    appointment: {},
};

function appointment(state = INITIAL_STATE, action) {
    switch (action.type) {
        case types.UPTDATE_APPOINTMENT:
            return produce(state, (draft) => {
                draft.appointments =action.appointments;
                return draft
            })

        default:
            return state;
    }
}

export default appointment;