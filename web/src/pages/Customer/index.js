import { useEffect } from "react";
import { Button, Drawer, Modal } from "rsuite";
import "rsuite/dist/rsuite.css";
import RemindIcon from "@rsuite/icons/RemindFill";
import moment from "moment";
import Table from "../../components/Table";

import { useDispatch, useSelector } from "react-redux";
import {
  allCustomer,
  updateCustomer,
  filterCustomers,
  addCustomers,
  unlinkCustomer,
} from "../../store/modules/customer/actions";

const Customer = () => {
  const dispatch = useDispatch();
  const { customers, customer, behavior, form, components } = useSelector(
    (state) => state.customer,
  );

  const setComponent = (component, state) => {
    dispatch(
      updateCustomer({
        components: { ...components, [component]: state },
      }),
    );
  };

  const setCustomer = (key, value) => {
    dispatch(
      updateCustomer({
        customer: { ...customer, [key]: value },
      }),
    );
  };

  const save = () => {
    dispatch(addCustomers());
  };

  const remove = () => {
    dispatch(unlinkCustomer());
  };

  useEffect(() => {
    dispatch(allCustomer());
  }, [dispatch]);

  return (
    <div className="col p-5 h-100 overflow-auto">
      <Drawer
        open={components.drawer}
        size="sm"
        onClose={() => setComponent("drawer", false)}
      >
        <Drawer.Body>
          <h3>{behavior === "create" ? "Create new" : "Update"} customer</h3>
          <div className="row mt-3">
            <div className="form-group col-12 mb-3">
              <b>E-mail</b>
              <div className="input-group">
                <input
                  type="email"
                  className="form-control"
                  placeholder="Customer E-mail"
                  disabled={behavior === "update"}
                  value={customer.email}
                  onChange={(e) => setCustomer("email", e.target.value)}
                ></input>

                {(behavior === "create") &
                (
                  <div className="input-group-append">
                    <Button
                      appearance="primary"
                      loading={form.filtering}
                      disabled={form.filtering}
                      onClick={() => dispatch(filterCustomers())}
                    >
                      Search
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="form-group col-6 ">
              <b className="">Name</b>
              <input
                type="text"
                className="form-control"
                placeholder="Customer Name"
                disabled={form.disabled}
                value={customer.name}
                onChange={(e) => setCustomer("name", e.target.value)}
              ></input>
            </div>

            <div className="form-group col-6 ">
              <b className="">Phone/WhatsApp</b>
              <input
                type="text"
                className="form-control"
                placeholder="Customer phone"
                disabled={form.disabled}
                value={customer.phone}
                onChange={(e) => setCustomer("phone", e.target.value)}
              ></input>
            </div>

            <div className="form-group col-6 ">
              <b className="">Date of Birth</b>
              <input
                type="date"
                className="form-control"
                disabled={form.disabled}
                value={customer.date}
                onChange={(e) => setCustomer("date", e.target.value)}
              ></input>
            </div>

            <div className="form-group col-6 ">
              <b>Sex</b>
              <select
                className="form-select"
                disabled={form.disabled}
                value={customer.sex}
                onChange={(e) => setCustomer("sex", e.target.value)}
              >
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>

            <div className="form-group col-6 ">
              <b className="">Customer Type</b>
              <select
                className="form-control"
                disabled={form.disabled}
                value={customer.document.type}
                onChange={(e) =>
                  setCustomer("document", {
                    ...customer.document,
                    type: e.target.value,
                  })
                }
              >
                <option value="individual">Individual</option>
                <option value="corporation">Business</option>
              </select>
            </div>

            <div className="form-group col-6 ">
              <b className="">Document Number</b>
              <input
                type="text"
                className="form-control"
                disabled={form.disabled}
                value={customer.document.number}
                onChange={(e) =>
                  setCustomer("document", {
                    ...customer.document,
                    number: e.target.value,
                  })
                }
              ></input>
            </div>

            <div className="form-group col-3">
              <b>Postal Code</b>
              <input
                type="text"
                className="form-control"
                placeholder="Postal Code"
                disabled={form.disabled}
                value={customer.address.postalcode}
                onChange={(e) =>
                  setCustomer("address", {
                    ...customer.address,
                    postalcode: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-group col-6">
              <b>Street</b>
              <input
                type="text"
                className="form-control"
                placeholder="Street"
                disabled={form.disabled}
                value={customer.address.street}
                onChange={(e) =>
                  setCustomer("address", {
                    ...customer.address,
                    street: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-group col-3">
              <b>Number</b>
              <input
                type="text"
                className="form-control"
                placeholder="Number"
                disabled={form.disabled}
                value={customer.address.number}
                onChange={(e) =>
                  setCustomer("address", {
                    ...customer.address,
                    number: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-group col-3">
              <b>Region</b>
              <input
                type="text"
                className="form-control"
                placeholder="Region"
                disabled={form.disabled}
                value={customer.address.state}
                onChange={(e) =>
                  setCustomer("address", {
                    ...customer.address,
                    state: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-group col-9">
              <b>City</b>
              <input
                type="text"
                className="form-control"
                placeholder="City"
                disabled={form.disabled}
                value={customer.address.city}
                onChange={(e) =>
                  setCustomer("address", {
                    ...customer.address,
                    city: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <Button
            block
            appearance="primary"
            className="mt-3"
            color={behavior == "create" ? "green" : "red"}
            size="lg"
            loading={form.saving}
            onClick={() => {
              if (behavior == "create") {
                save();
              } else {
                setComponent("confirmDelete", true);
              }
            }}
          >
            {behavior == "create" ? "Save" : "Remove"} Customer
          </Button>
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
          {"  "} Are you sure you want to remove this customer? This action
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
            <h2 className="mb-4 mt-0"> Customer</h2>
            <div>
              <button
                className="btn btn-primary btn-lg"
                onClick={() => {
                  dispatch(
                    updateCustomer({
                      behavior: "create",
                    }),
                  );

                  setComponent("drawer", true);
                }}
              >
                <span className="mdi mdi-plus">New Customer</span>
              </button>
            </div>
          </div>
          <Table
            loading={form.filtering}
            data={customers}
            config={[
              { label: "Name", key: "name", width: 200, fixed: true },
              { label: "E-mail", key: "email", width: 200 },
              { label: "Phone", key: "phone", width: 200 },
              {
                label: "Sex",
                content: (client) => (client.sex === "M" ? "Male" : "Female"),
                width: 200,
              },
              {
                label: "Date Created",
                content: (client) =>
                  moment(client.createdAt).format("DD/MM/YYYY"),
                width: 200,
              },
            ]}
            actions={(customer) => (
              <Button appearance="primary" color="blue" size="xs">
                Show Information
              </Button>
            )}
            onRowClick={(customer) => {
              dispatch(
                updateCustomer({
                  behavior: "update",
                }),
              );
              dispatch(
                updateCustomer({
                  customer,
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

export default Customer;
