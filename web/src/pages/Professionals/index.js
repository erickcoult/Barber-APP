import { useEffect } from "react";
import { Button, Drawer, Modal, TagPicker, Checkbox } from "rsuite";
import "rsuite/dist/rsuite.css";
import RemindIcon from "@rsuite/icons/RemindFill";
import moment from "moment";
import Table from "../../components/Table";

import { useDispatch, useSelector } from "react-redux";
import {
  allProfessional,
  updateProfessional,
  filterProfessionals,
  addProfessionals,
  unlinkProfessional,
  allServices,
} from "../../store/modules/professional/actions";

const Professionals = () => {
  const dispatch = useDispatch();
  const { professionals, professional, behavior, form, components, services } =
    useSelector((state) => state.professional);

  const setComponent = (component, state) => {
    dispatch(
      updateProfessional({
        components: { ...components, [component]: state },
      }),
    );
  };

  const setProfessional = (key, value) => {
    dispatch(
      updateProfessional({
        professional: { ...professional, [key]: value },
      }),
    );
  };

  const save = () => {
    dispatch(addProfessionals());
  };

  const remove = () => {
    dispatch(unlinkProfessional());
  };

  useEffect(() => {
    dispatch(allProfessional());
    dispatch(allServices())
  }, [dispatch]);

  return (
    <div className="col p-5 h-100 overflow-auto">
      <Drawer
        open={components.drawer}
        size="sm"
        onClose={() => setComponent("drawer", false)}
      >
        <Drawer.Body>
          <h3>
            {behavior === "create" ? "Create new" : "Update"} Professional
          </h3>

          <div className="row mt-3">
            <div className="form-group col-12">
              <b>E-mail</b>
              <div className="input-group mb-3">
                <input
                  disabled={behavior === "update"}
                  type="email"
                  className="form-control"
                  placeholder="Professional E-mail"
                  value={professional.email}
                  onChange={(e) => setProfessional("email", e.target.value)}
                />

                {behavior === "create" && (
                  <Button
                    appearance="primary"
                    loading={form.filtering}
                    disabled={form.filtering}
                    onClick={() => dispatch(filterProfessionals())}
                  >
                    Search
                  </Button>
                )}
              </div>
            </div>

            <div className="form-group col-6">
              <b>Name</b>
              <input
                type="text"
                className="form-control"
                placeholder="Professional Name"
                disabled={form.disabled}
                value={professional.name}
                onChange={(e) => setProfessional("name", e.target.value)}
              />
            </div>

            <div className="form-group col-6">
              <b>Status</b>
              <select
                className="form-select"
                disabled={form.disabled && behavior === "create"}
                value={professional.link}
                onChange={(e) => setProfessional("link", e.target.value)}
              >
                <option value="A">Active</option>
                <option value="I">Inactive</option>
              </select>
            </div>

            <div className="form-group col-4">
              <b>Phone / WhatsApp</b>
              <input
                type="text"
                className="form-control"
                placeholder="Professional Phone"
                disabled={form.disabled}
                value={professional.phone}
                onChange={(e) => setProfessional("phone", e.target.value)}
              />
            </div>

            <div className="form-group col-4">
              <b>Date of Birth</b>
              <input
                type="date"
                className="form-control"
                disabled={form.disabled}
                min= "1930-01-01"
                max={moment().format("YYYY-MM-DD")}
                value={professional.date}
                onChange={(e) => setProfessional("date", e.target.value)}
              />
            </div>

            <div className="form-group col-4">
              <b>Sex</b>
              <select
                className="form-select"
                disabled={form.disabled}
                value={professional.sex}
                onChange={(e) => setProfessional("sex", e.target.value)}
              >
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>

            <div className="col-12">
              <b>Specialties</b>

              <TagPicker
                size="lg"
                block
                data={services}
                labelKey="title"
                valueKey="_id"
                disabled={form.disabled && behavior === "create"}
                value={professional.specialties.map(
                  (specialty) => specialty.value ?? specialty,
                )}
                onChange={(value) => setProfessional("specialties", value)}
              />

              <Checkbox
                checked={
                  services.length > 0 &&
                  services.every((service) =>
                    professional.specialties.some(
                      (specialty) =>
                        (specialty.value ?? specialty) === service._id,
                    ),
                  )
                }
                disabled={form.disabled && behavior === "create"}
                onChange={(value, checked) => {
                  setProfessional(
                    "specialties",
                    checked ? services.map((service) => service._id) : [],
                  );
                }}
              >
                Select All
              </Checkbox>
            </div>
          </div>

          <Button
            loading={form.saving}
            appearance="primary"
            color={behavior === "create" ? "green" : "blue"}
            size="lg"
            block
            onClick={() => save()}
            className="mt-3"
          >
            {behavior === 'create' ? 'Save': 'Update'} Professional
          </Button>

          {behavior === "update" && (
            <Button
              loading={form.saving}
              appearance="primary"
              color="red"
              size="lg"
              block
              onClick={() => setComponent("confirmDelete", true)}
              className="mt-1"
            >
              Remove Professional
            </Button>
          )}
        </Drawer.Body>
      </Drawer>

      <Modal
        open={components.confirmDelete}
        onClose={() => setComponent("confirmDelete", false)}
        size="xs"
      >
        <Modal.Body>
          <RemindIcon
            style={{
              color: "#ffb300",
              fontSize: 24,
            }}
          />
          {"  "} Are you sure you want to remove this professional? This action
          cannot be undone
        </Modal.Body>

        <Modal.Footer>
          <Button
            loading={form.saving}
            onClick={() => remove()}
            color="red"
            appearance="primary"
          >
            Yes, I'm sure!
          </Button>

          <Button
            onClick={() => setComponent("confirmDelete", false)}
            appearance="subtle"
          >
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="row">
        <div className="col-12">
          <div className="w-100 d-flex justify-content-between">
            <h2 className="mb-4 mt-0"> Professionals</h2>
            <div>
              <button
                className="btn btn-primary btn-lg"
                onClick={() => {
                  dispatch(
                    updateProfessional({
                      behavior: "create",
                    }),
                  );

                  setComponent("drawer", true);
                }}
              >
                <span className="mdi mdi-plus">New Professional</span>
              </button>
            </div>
          </div>
          <Table
            loading={form.filtering}
            data={professionals}
            config={[
              { label: "Name", key: "name", width: 200, fixed: true },
              { label: "E-mail", key: "email", width: 200 },
              { label: "Phone", key: "phone", width: 200 },
              {
                label: "Sex",
                content: (professional) =>
                  professional.sex === "M" ? "Male" : "Female",
                width: 200,
              },
              {
                label: "Date Created",
                content: (professional) =>
                  moment(professional.createdAt).format("DD/MM/YYYY"),
                width: 200,
              },
            ]}
            actions={(professional) => (
              <Button appearance="primary" color="blue" size="xs">
                Show Information
              </Button>
            )}
            onRowClick={(professional) => {
              dispatch(
                updateProfessional({
                  behavior: "update",
                }),
              );
              dispatch(
                updateProfessional({
                  professional,
                }),
              );
              setComponent("drawer", true);
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Professionals;
