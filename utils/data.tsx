import { CoursesSvg } from "@/svgs/courses";
import { LecturersSvg } from "@/svgs/lecturers";
import { LocationsSvg } from "@/svgs/locations";
import { SchedulesSvg } from "@/svgs/schedules";

export const sidebarNav = [
  {
    title: "Schedules",
    link: "/schedules",
    icon: <SchedulesSvg />,
  },
  {
    title: "Courses",
    link: "/courses",
    icon: <CoursesSvg />,
  },
  {
    title: "Lecturers",
    link: "/lecturers",
    icon: <LecturersSvg />,
  },
  {
    title: "Locations",
    link: "/locations",
    icon: <LocationsSvg />,
  },
];

export const courseUnits = [
  { title: "1", value: "1" },
  { title: "2", value: "2" },
  { title: "3", value: "3" },
  { title: "4", value: "4" },
  { title: "5", value: "5" },
  { title: "6", value: "6" },
];

export const levelData = [
  { title: "100", value: "100" },
  { title: "200", value: "200" },
  { title: "300", value: "300" },
  { title: "400", value: "400" },
  { title: "500", value: "500" },
];

export const audience = [
  { title: "51-100", value: "51-100" },
  { title: "101-200", value: "101-200" },
  { title: "201-500", value: "201-500" },
  { title: "501-1000", value: "501-1000" },
];
