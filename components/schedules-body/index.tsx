/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";
import React, { useEffect, useState } from "react";
import styles from "./styles.module.css";
import { PlusSvg } from "@/svgs/plus";
import { Modal } from "../modal";
import { SubmitHandler, useForm } from "react-hook-form";
import Input from "../input";
import { Select } from "../select";
import { Loader } from "../loader";
import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/utils/firebase";
import { toast } from "react-toastify";
import { locationData } from "../location-body";

export interface TimeSlot {
  id: string;
  courseCode: string;
  courseTitle: string;
  startTime: string;
  endTime: string;
  type: "Lecture" | "Exam";
  color: string;
}

interface Schedule {
  courseCode: string;
  courseTitle: string;
  lecturerId: string;
  roomId: string;
  day: string;
  startTime: string; // e.g. "08:00"
  endTime: string; // e.g. "10:00"
  type: "Lecture" | "Exam";
  color: string;
  level: string;
}

export interface DaySchedule {
  day: string;
  timeSlots: TimeSlot[];
}

export interface ScheduleData {
  timeRange: {
    start: number; // 7 for 7 AM
    end: number; // 19 for 7 PM
  };
}

type CreateForm = {
  course: string;
  start: string;
  end: string;
  location: string;
  day: string;
};

export type CoursesProps = {
  audience: string;
  code: string;
  lecturers: string[];
  level: string;
  name: string;
  unit: string;
  id: string;
};

export const SchedulesBody = () => {
  const { register, handleSubmit, control, setValue } = useForm<CreateForm>();

  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState<CoursesProps[]>([]);
  const [schedule, setSchedule] = useState<DaySchedule[]>([]);
  const scheduleData: ScheduleData = {
    timeRange: { start: 7, end: 18 },
  };
  const [active, setActive] = useState<"Lecture" | "Exam">("Lecture");
  const [createSchedule, setCreateSchedule] = useState(false);
  const generateTimeHeaders = () => {
    const headers = [];
    for (let hour = scheduleData.timeRange.start; hour <= scheduleData.timeRange.end; hour++) {
      if (hour === 12) {
        headers.push("12 PM");
      } else if (hour > 12) {
        headers.push(`${hour - 12} PM`);
      } else {
        headers.push(`${hour} AM`);
      }
    }
    return headers;
  };
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const colorOptions = [
    { title: "100", value: "#1671D9" },
    { title: "200", value: "#0F973D" },
    { title: "300", value: "#F3A218" },
    { title: "400", value: "#F56630" },
    { title: "500", value: "#D42620" },
  ];
  // const getRandomColor = (): string => {
  //   const randomIndex = Math.floor(Math.random() * colorOptions.length);
  //   return colorOptions[randomIndex];
  // };
  const fetchEventsFromFirestore = async () => {
    try {
      const queryData = query(collection(db, "courses"));
      const querySnapshot = await getDocs(queryData);
      const queryDataSchedule = query(collection(db, "schedules"));
      const querySnapshotSchedule = await getDocs(queryDataSchedule);

      const firebaseCourses: CoursesProps[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data() as CoursesProps;
        if (data) {
          firebaseCourses.push(data); // Add all dates from Firebase
        }
      });

      setCourses(firebaseCourses);
      const firebaseSchedules: DaySchedule[] = querySnapshotSchedule.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<DaySchedule, "id">),
      }));

      // Initialize days structure
      const days: DaySchedule[] = DAYS.map((day) => ({
        day,
        timeSlots: [],
      }));

      // Group courses by day
      firebaseSchedules.forEach((course) => {
        const dayObj = days.find((d) => d.day === course.day);
        if (dayObj) {
          // @ts-expect-error
          dayObj.timeSlots.push(course);
        }
      });
      setSchedule(days);
    } catch (error) {
      console.error("Error fetching events from Firestore:", error);
    }
  };

  useEffect(() => {
    fetchEventsFromFirestore();
  }, []);

  // Calculate position for time slot and handle overlapping
  const getTimeSlotPosition = (startTime: string, endTime: string, slotIndex: number, overlappingSlots: number) => {
    const parseTime = (time: string) => {
      const [hourStr, minuteStr] = time.split(":");
      return parseInt(hourStr) + parseInt(minuteStr) / 60;
    };

    const startHour = parseTime(startTime);
    const endHour = parseTime(endTime);
    const totalHours = scheduleData.timeRange.end - scheduleData.timeRange.start + 1;

    // Calculate percentage positions
    const leftPercent = ((startHour - scheduleData.timeRange.start) / totalHours) * 100;
    const widthPercent = ((endHour - startHour) / totalHours) * 100;
    // Calculate vertical positioning for overlapping slots
    const slotHeight = overlappingSlots > 1 ? 32 : 40; // Smaller height when multiple slots
    const topOffset = 8 + slotIndex * (slotHeight + 2); // Stack vertically with small gap

    return {
      left: `${leftPercent}%`,
      width: `${widthPercent}%`,
      top: `${topOffset}px`,
      height: `${slotHeight}px`,
    };
  };

  // Group overlapping time slots by time period
  const getOverlappingSlots = (timeSlots: TimeSlot[]) => {
    const grouped: { [key: string]: TimeSlot[] } = {};

    timeSlots.forEach((slot) => {
      const key = `${slot.startTime}-${slot.endTime}`;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(slot);
    });

    return grouped;
  };

  const timeHeaders = generateTimeHeaders();

  const createCourseAction: SubmitHandler<CreateForm> = async (e) => {
    try {
      setLoading(true);

      const currentCourse = courses?.find((item) => item.code === e.course);
      const color = colorOptions?.find((item) => item.title === currentCourse?.level);

      const schedule: Schedule = {
        courseCode: e.course,
        courseTitle: currentCourse?.name || "",
        lecturerId: currentCourse?.lecturers[0] || "",
        roomId: e.location,
        day: e.day,
        startTime: e.start,
        endTime: e.end,
        type: "Lecture",
        color: color?.value as string,
        level: currentCourse?.level || "", // 🔹 add level for easier checks
      };

      function timesOverlap(start1: string, end1: string, start2: string, end2: string) {
        return start1 < end2 && start2 < end1;
      }

      const q = query(collection(db, "schedules"), where("day", "==", schedule.day));
      const snapshot = await getDocs(q);

      for (const docSnap of snapshot.docs) {
        const existing = docSnap.data() as Schedule;

        // 🔹 Check lecturer conflict
        if (existing.lecturerId === schedule.lecturerId && timesOverlap(existing.startTime, existing.endTime, schedule.startTime, schedule.endTime)) {
          toast.error("Lecturer is not available at this time.");
          setLoading(false);
          return;
        }

        // 🔹 Check room conflict
        if (existing.roomId === schedule.roomId && timesOverlap(existing.startTime, existing.endTime, schedule.startTime, schedule.endTime)) {
          toast.error("Room is already booked at this time.");
          setLoading(false);
          return;
        }

        // 🔹 Check course conflict
        if (existing.courseCode === schedule.courseCode && timesOverlap(existing.startTime, existing.endTime, schedule.startTime, schedule.endTime)) {
          toast.error("This course is already scheduled at this time.");
          setLoading(false);
          return;
        }

        // 🔹 Check level conflict
        if (existing.level === schedule.level && timesOverlap(existing.startTime, existing.endTime, schedule.startTime, schedule.endTime)) {
          toast.error(`Level ${schedule.level} already has a course scheduled at this time.`);
          setLoading(false);
          return;
        }
      }

      // ✅ If no conflicts, create new schedule
      await addDoc(collection(db, "schedules"), schedule);

      toast.success("Created Successfully");
      setCreateSchedule(false);
    } catch (error) {
      console.error("Error creating schedule:", error);
      toast.error("Failed to create schedule.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventsFromFirestore();
  }, [createSchedule]);

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <div>
          <h2>Welcome back, Admin</h2>
          <p>View, manage and create course schedules</p>
        </div>
        <button onClick={() => setCreateSchedule(true)}>
          <PlusSvg />
          Add a schedule
        </button>
      </div>
      <div className={styles.middle}>
        <div>
          <p
            onClick={() => setActive("Lecture")}
            style={active === "Lecture" ? { backgroundColor: "#FFFFFF", border: "1px solid #E4E7EC", boxShadow: "0px 1px 3px 0px #0000000A" } : {}}>
            Lecture
          </p>
          <p onClick={() => setActive("Exam")} style={active === "Exam" ? { backgroundColor: "#FFFFFF", border: "1px solid #E4E7EC", boxShadow: "0px 1px 3px 0px #0000000A" } : {}}>
            Exam
          </p>
        </div>
      </div>
      <div className={styles.scheduleContainer}>
        {/* Time Header Row */}
        <div className={styles.timeHeaderRow}>
          <div className={styles.emptyCorner}></div>
          <div className={styles.timeHeaders}>
            {timeHeaders.map((time) => (
              <div key={time} className={styles.timeHeader}>
                {time}
              </div>
            ))}
          </div>
        </div>

        {/* Schedule Rows */}
        {schedule.map((daySchedule) => {
          const filteredSlots = daySchedule.timeSlots.filter((slot) => slot.type === active);

          // Group overlapping slots
          const overlappingGroups = getOverlappingSlots(filteredSlots);

          return (
            <div key={daySchedule.day} className={styles.dayRow}>
              {/* Day Label */}
              <div className={styles.dayLabel}>{daySchedule.day}</div>

              {/* Time Grid */}
              <div className={styles.timeGrid}>
                {/* Background columns */}
                {timeHeaders.map((_, index) => (
                  <div key={index} className={styles.timeColumn} />
                ))}

                {/* Course Time Slots */}
                {Object.entries(overlappingGroups).map(([_, slots]) =>
                  slots.map((slot, slotIndex) => {
                    const position = getTimeSlotPosition(slot.startTime, slot.endTime, slotIndex, slots.length);
                    return (
                      <div
                        key={slot.id}
                        className={styles.timeSlot}
                        style={{
                          backgroundColor: slot.color,
                          left: position.left,
                          width: position.width,
                          top: position.top,
                          height: position.height,
                        }}>
                        <div className={styles.timeSlotCode}>{slot.courseCode}</div>
                        <div className={styles.timeSlotTime}>
                          {slot.startTime} - {slot.endTime}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
      {createSchedule && (
        <Modal title="Add lecture schedulee" closeAction={() => setCreateSchedule(false)}>
          <form className={styles.create} onSubmit={handleSubmit(createCourseAction)}>
            <div className={styles.createForm}>
              <Select
                name="course"
                register={register}
                data={courses?.map((item) => ({ title: `${item.code}-${item.name} `, value: item.code }))}
                placeholder="Select course"
                label="Course"
                control={control}
                onChange={(e) => setValue("course", e.target.value)}
              />
              <Select
                name="day"
                register={register}
                data={DAYS.map((item) => ({ title: item, value: item }))}
                placeholder="Select day"
                label="Day"
                control={control}
                onChange={(e) => setValue("day", e.target.value)}
              />
              <div className={styles.double}>
                <Input register={register} label="Start time" placeholder="08:00 AM" name="start" disabled={false} type="time" />
                <Input register={register} label="End time" placeholder="10:00 AM" name="end" disabled={false} type="time" />
              </div>
              <Select
                name="location"
                register={register}
                data={locationData?.map((item) => ({ title: item.name, value: item.name }))}
                placeholder="Select Location"
                label="Location"
                control={control}
                onChange={(e) => setValue("location", e.target.value)}
              />
            </div>
            <div className={styles.buttons}>
              <button type="button" onClick={() => setCreateSchedule(false)}>
                Cancel
              </button>
              <button type="submit" style={{ backgroundColor: "#034592" }}>
                {loading ? <Loader /> : "Add course"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
