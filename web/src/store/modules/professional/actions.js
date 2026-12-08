import types from './types'
export function allProfessional () {
    return {type: types.ALL_PROFESSIONAL}
}

export function updateProfessional(payload) {
    return { type: types.UPDATE_PROFESSIONAL, payload}
}

export function filterProfessionals() {
    return {type: types.FILTER_PROFESSIONAL}
}

export function addProfessionals() {
    return {type: types.ADD_PROFESSIONAL}
}

export function resetProfessionals() {
    return {type: types.RESET_PROFESSIONAL}
}

export function unlinkProfessional(){
    return {type: types.UNLINK_PROFESSIONAL}
}

export function allServices(){
    return {type: types.ALL_SERVICES}
}

