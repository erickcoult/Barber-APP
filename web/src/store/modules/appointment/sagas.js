import { all, takeLatest, call, put } from "redux-saga/effects";
import {updateAppointment} from './actions'
import types from "./types";
import api from "../../../services/api";
import consts from "../../../consts";

export function* filterAppointment({ start, end }) {
  try {
    const {data: res} = yield call(api.post, "/appointment/filter", {
      salonId: consts.salonId,
      range: {
        start: start,
        end: end,
      },
    });

    if(res.error) {
        alert(res.message);
        return false
    }

    yield put(updateAppointment(res.appointments))


  } catch (err) {
    alert(err.message);
  }
}

export default all([takeLatest(types.FILTER_APPOINTMENT, filterAppointment)]);
