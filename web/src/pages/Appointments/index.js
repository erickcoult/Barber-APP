import { useEffect } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import moment from "moment";
import { useDispatch, useSelector } from "react-redux";
import { filterAppointment } from "../../store/modules/appointment/actions";

const localizer = momentLocalizer(moment);

const Appointments = () => {
  const Dispatch = useDispatch();
  const { appointments } = useSelector((state) => state.appointment);

  const formatEvent = appointments.map((appointment) => ({
    title: `${appointment.serviceId.title} - ${appointment.customerId.name} - ${appointment.professionalId.name}`,

    start: moment(appointment.date).toDate(),

    end: moment(appointment.date)
      .add(appointment.serviceId.duration, "minutes")
      .toDate(),
  }));

  const formatRange = (period) => {
    let finalRange = {};
    if (Array.isArray(period)) {
      finalRange = {
        start: moment(period[0]).format("YYYY-MM-DD"),
        end: moment(period[period.length - 1]).format("YYYY-MM-DD"),
      };
    } else {
      finalRange = {
        start: moment(period.start).format("YYYY-MM-DD"),
        end: moment(period.end).format("YYYY-MM-DD"),
      };
    }

    return finalRange;
  };

  useEffect(() => {
    Dispatch(
      filterAppointment(
        moment().weekday(0).format("YYYY-MM-DD"),
        moment().weekday(6).format("YYYY-MM-DD"),
      ),
    );
  }, []);

  return (
    <div className="col p-5 h-100 overflow-auto">
      <div className="row">
        <div className="col-12">
          <h2 className="mb-4 mt-0"> Appointments</h2>
          <Calendar
            localizer={localizer}
            onRangeChange={(period) => {
              const {start, end} = formatRange(period)
              Dispatch(
                filterAppointment(start, end),
              );
            }}
            events={formatEvent}
            defaultView="week"
            selectable
            popup
            style={{ height: 600 }}
          />
        </div>
      </div>
    </div>
  );
};

export default Appointments;
