import { BrowserRouter as Router, Routes, Route } from "react-router";

import "./style.css";

import Header from "./components/Header";
import Sidebar from "./components/SideBar";
import Appointments from "./pages/Appointments";
import Customer from "./pages/Customer";

const AppRoutes = () => {
  return (
    <Router>
      <Header />

      <div className="container-fluid h-100">
        <div className="row h-100">
          <Sidebar />

          <Routes>
            <Route path="/" element={<Appointments />} />
            <Route path="/customer" element={<Customer />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
};

export default AppRoutes;