import { NavLink } from "react-router";
import logo from "../../assets/logo.png";

const Sidebar = () => {
  return (
    <sidebar className="col-2 h-100">
      <img src={logo} alt="logo" className="img-fluid px-3 py-4" />

      <ul className="p-0 m-0">
        <li>
          <NavLink to="/">
            <span className="material-symbols-outlined">calendar_check</span>
            <text>Appointments</text>
          </NavLink>
        </li>

        <li>
          <NavLink to="/customer">
            <span className="material-symbols-outlined">group</span>
            <text>Customer</text>
          </NavLink>
        </li>

        <li>
          <NavLink to="/professionals">
            <span class="material-symbols-outlined">id_card_2</span>
            <text>Professionals</text>
          </NavLink>
        </li>
      </ul>
    </sidebar>
  );
};

export default Sidebar;
