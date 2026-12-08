import {all} from 'redux-saga/effects'

import appointment from './modules/appointment/sagas'
import customers from './modules/customer/sagas'
import professional from './modules/professional/sagas'

export default function* rootSaga() {
    return yield all([appointment, customers, professional]);
}