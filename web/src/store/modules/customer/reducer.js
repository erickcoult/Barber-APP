import { produce } from "immer";
import types from "./types";

const INITIAL_STATE = {
    behavior: 'create', // update
    components: {
        drawer: false,
        confirmDelete: false
    },
    form: {
        filtering: false,
        disabled: true,
        saving: false,
    },
  customers: [],
  customer: {
    name: "",
    email: "",
    phone: "",
    date: "",
    sex: "",
    document: {
      type: "individual",
      number: "",
    },
    address: {
      city: "",
      state: "",
      postalcode: "",
      number: "",
      country: "br",
    },
  },
};

function customer(state = INITIAL_STATE, action) {
  switch (action.type) {
    case types.UPDATE_CUSTOMER: {
      return produce(state, (draft) => {
        console.log(action);
        draft = { ...draft, ...action.payload };
        return draft;
      });
    }
    case types.RESET_CUSTOMER: {
      return produce(state, (draft) => {
        draft.customer = INITIAL_STATE.customer
        return draft;
      });
    }


    default:
      return state;
  }
}

export default customer;
