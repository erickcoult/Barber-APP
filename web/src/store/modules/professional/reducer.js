import { produce } from "immer";
import types from "./types";

const INITIAL_STATE = {
  behavior: "create", // update
  components: {
    drawer: false,
    confirmDelete: false,
  },
  form: {
    filtering: false,
    disabled: true,
    saving: false,
  },
  professionals: [],
  services: [],
  professional: {
    name: "",
    email: "",
    phone: "",
    date: "",
    sex: "M",
    link: "A",
    specialties: [],
  },
};

function professional(state = INITIAL_STATE, action) {
  switch (action.type) {
    case types.UPDATE_PROFESSIONAL: {
      return produce(state, (draft) => {
        console.log(action);
        draft = { ...draft, ...action.payload };
        return draft;
      });
    }
    case types.RESET_PROFESSIONAL: {
      return produce(state, (draft) => {
        draft.professional = INITIAL_STATE.professional;
        return draft;
      });
    }

    default:
      return state;
  }
}

export default professional;
