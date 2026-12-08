import { takeLatest, all, call, put, select } from "redux-saga/effects";
import {
  updateProfessional,
  allProfessional as allProfessionalAction,
  resetProfessionals,
} from "./actions";
import types from "./types";
import api from "../../../services/api";
import consts from "../../../consts";

export function* allProfessionals() {
  const { form } = yield select((state) => state.professional);

  try {
    yield put(updateProfessional({ form: { ...form, filtering: true } }));

    const { data: res } = yield call(
      api.get,
      `/professional/salon/${consts.salonId}`,
    );

    yield put(updateProfessional({ form: { ...form, filtering: false } }));

    if (res.error) {
      alert(res.message);
      return false;
    }

    yield put(
      updateProfessional({
        professionals: res.professionals,
      }),
    );
  } catch (err) {
    yield put(updateProfessional({ form: { ...form, filtering: false } }));
    alert(err.message);
  }
}

export function* filterProfessionals() {
  const { form, professional } = yield select((state) => state.professional);

  try {
    yield put(updateProfessional({ form: { ...form, filtering: true } }));

    const { data: res } = yield call(api.post, `/professional/filter`, {
      filters: {
        email: professional.email,
        status: "A",
      },
    });

    yield put(updateProfessional({ form: { ...form, filtering: false } }));

    if (res.error) {
      alert(res.message);
      return false;
    }

    if (res.professionals.length > 0) {
      yield put(
        updateProfessional({
          professional: {
            ...professional,
            ...res.professionals[0],
          },
          form: { ...form, filtering: false, disabled: true },
        }),
      );
    } else {
      yield put(
        updateProfessional({
          form: { ...form, filtering: false, disabled: false },
        }),
      );
    }
  } catch (err) {
    yield put(updateProfessional({ form: { ...form, filtering: false } }));
    alert(err.message);
  }
}

export function* addProfessionals() {
  const { form, professional, components, behavior } = yield select(
    (state) => state.professional,
  );

  try {
    yield put(updateProfessional({ form: { ...form, saving: true } }));
    let res = {};

    if (behavior === "create") {
      const response = yield call(api.post, `/professional`, {
        salonId: consts.salonId,
        professional,
      });
      res = response.data;
    } else {
      const response = yield call(api.put, `/professional/${professional._id}`, {
        link: professional.link,
        linkId: professional.linkId,
        specialties: professional.specialties,
      });
      res = response.data;
    }

    yield put(updateProfessional({ form: { ...form, saving: false } }));

    if (res.error) {
      alert(res.message);
      return false;
    }

    yield put(allProfessionalAction());
    yield put(
      updateProfessional({
        components: { ...components, drawer: false },
      }),
    );
    yield put(resetProfessionals());
  } catch (err) {
    yield put(updateProfessional({ form: { ...form, saving: false } }));
    alert(err.message);
  }
}

export function* unlinkProfessional() {
  const { form, professional, components } = yield select(
    (state) => state.professional,
  );

  try {
    yield put(updateProfessional({ form: { ...form, saving: true } }));

    const { data: res } = yield call(
      api.delete,
      `/professional/link/${professional.linkId}`,
    );

    yield put(updateProfessional({ form: { ...form, saving: false } }));

    if (res.error) {
      alert(res.message);
      return false;
    }

    yield put(allProfessionalAction());
    yield put(
      updateProfessional({
        components: { ...components, drawer: false, confirmDelete: false },
      }),
    );
    yield put(resetProfessionals());
  } catch (err) {
    yield put(updateProfessional({ form: { ...form, saving: false } }));
    alert(err.message);
  }
}

export function* allServices() {
  const { form } = yield select((state) => state.professional);

  try {
    yield put(updateProfessional({ form: { ...form, filtering: true } }));

    const { data: res } = yield call(
      api.get,
      `/service/salon/${consts.salonId}`,
    );

    yield put(updateProfessional({ form: { ...form, filtering: false } }));
    if (res.error) {
      alert(res.message);
      return false;
    }

    yield put(updateProfessional({ services: res.services }));
  } catch (err) {
    yield put(updateProfessional({ form: { ...form, filtering: false } }));
    alert(err.message);
  }
}

export default all([
  takeLatest(types.ALL_PROFESSIONAL, allProfessionals),
  takeLatest(types.FILTER_PROFESSIONAL, filterProfessionals),
  takeLatest(types.ADD_PROFESSIONAL, addProfessionals),
  takeLatest(types.UNLINK_PROFESSIONAL, unlinkProfessional),
  takeLatest(types.ALL_SERVICES, allServices),
]);
