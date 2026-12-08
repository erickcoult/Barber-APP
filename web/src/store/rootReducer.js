import {combineReducers} from 'redux'

import appointment from './modules/appointment/reducer'
import customer from './modules/customer/reducer'
import professional from './modules/professional/reducer'

export default combineReducers({
    appointment,
    customer, 
    professional
});
