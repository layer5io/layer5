/* {{< calendar >}} island: FullCalendar month view of the community Google Calendar, as on live
   (Gatsby master src/sections/Community/Calendar/index.js: dayGrid + interaction + google-calendar plugins, same
   toolbar, buttons and height). Config comes from the shortcode's data-* attributes (hugo.yaml params.calendar).
   Clicking an event follows its Google Calendar link (FullCalendar renders events as <a href=htmlLink>), as on live.
   FullCalendar injects its own base CSS; the Layer5 look is assets/css/islands/calendar.css. */
import { Calendar } from "@fullcalendar/core";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import googleCalendarPlugin from "@fullcalendar/google-calendar";
import { whenVisible } from "./lib/dom.js";

whenVisible("[data-calendar]", (el) => {
  const { calendarId, calendarKey, calendarAdd } = el.dataset;
  const fallback = el.querySelector(".l5-cal__fallback");
  const mount = document.createElement("div");
  el.prepend(mount);
  const cal = new Calendar(mount, {
    plugins: [dayGridPlugin, interactionPlugin, googleCalendarPlugin],
    initialView: "dayGridMonth",
    googleCalendarApiKey: calendarKey,
    events: { googleCalendarId: calendarId },
    buttonText: { today: "Today" },
    customButtons: calendarAdd
      ? {
          addToCalendar: {
            text: "Add To Your Calendar",
            click: () => window.open(calendarAdd, "_blank", "noopener"),
          },
        }
      : {},
    headerToolbar: {
      left: "prev,next today",
      center: "title",
      right: calendarAdd ? "addToCalendar" : "",
    },
    showNonCurrentDates: false,
    contentHeight: 700,
    // The feed failed (offline, quota): keep the grid and show the Google Calendar link under it.
    eventSourceFailure: () => {
      if (fallback) fallback.hidden = false;
    },
    // a11y: FullCalendar's chevron spans are role="img" with no name; the button around them is already labeled.
    datesSet: () =>
      mount
        .querySelectorAll('.fc-icon[role="img"]')
        .forEach((i) => i.setAttribute("aria-hidden", "true")),
  });
  cal.render();
  if (fallback) fallback.hidden = true;
  el.classList.add("is-ready");
});
