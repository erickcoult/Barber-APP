import types from './types'

export function filterAppointment(start, end) {
  return {
    type: types.FILTER_APPOINTMENT,
    start,
    end
  };
}

export function updateAppointment(appointments){
    return {type: types.UPTDATE_APPOINTMENT, appointments}
}