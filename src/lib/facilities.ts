export type Facility = { id: string; title: string; label: string; body: string; image: string };

// Demonstration copy: confirm each facility with the hospital before launch.
export const FACILITIES: Facility[] = [
  {
    id: "diagnostics",
    label: "Diagnostics",
    title: "Imaging that gives clear answers.",
    body: "Imaging and diagnostic services sit close to the consultation rooms, so most investigations can be arranged without a second visit.",
    image: "/media/diagnostics.jpg",
  },
  {
    id: "operating-theatres",
    label: "Operating theatres",
    title: "Theatres prepared with care.",
    body: "Operating theatres are designed around strict infection-control routines, with dedicated preparation and recovery areas alongside.",
    image: "/media/operating-theatre.jpg",
  },
  {
    id: "intensive-care",
    label: "Intensive care",
    title: "Close attention, around the clock.",
    body: "Critical care beds are arranged so that nursing staff keep each patient in view, with families kept informed throughout.",
    image: "/media/icu.jpg",
  },
  {
    id: "patient-rooms",
    label: "Patient rooms",
    title: "Quiet rooms that help you rest.",
    body: "Rooms are planned for daylight, privacy and quiet, with space for a family member to stay close by.",
    image: "/media/patient-room.jpg",
  },
  {
    id: "laboratory",
    label: "Laboratory",
    title: "Results you can rely on.",
    body: "An on-site laboratory handles routine and urgent tests, so clinical teams can act on results without delay.",
    image: "/media/laboratory.jpg",
  },
  {
    id: "rehabilitation",
    label: "Rehabilitation",
    title: "Recovery continues after treatment.",
    body: "Physiotherapists work with patients from the first days of recovery, with plans that carry on after discharge.",
    image: "/media/rehabilitation.jpg",
  },
];
