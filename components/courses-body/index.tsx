"use client";
import React, { useEffect, useState } from "react";
import styles from "./styles.module.css";
import { ImportSvg } from "@/svgs/import";
import { PlusSvg } from "@/svgs/plus";
import { courseUnits, levelData, audience } from "@/utils/data";
import { DeleteSvg } from "@/svgs/delete";
import { EditSvg } from "@/svgs/edit";
import { UserSvg } from "@/svgs/user";
import { Modal } from "../modal";
import { DocumentsSvg } from "@/svgs/documents";
import { SubmitHandler, useForm } from "react-hook-form";
import Input from "../input";
import { Select } from "../select";
import { collection, deleteDoc, doc, getDocs, query, setDoc } from "firebase/firestore";
import { db } from "@/utils/firebase";
import { CaretDownSvg } from "@/svgs/caret-down";
import { toast } from "react-toastify";
import { Loader } from "../loader";
import { EditCourses } from "./edit";
import { LoadingSpinner } from "../loading";

type CreateForm = {
  name: string;
  code: string;
  audience: string;
  level: string;
  unit: string;
  lecturer: string;
};

type CoursesProps = {
  audience: string;
  code: string;
  lecturers: string[];
  level: string;
  name: string;
  unit: string;
  id: string;
};

export const CoursesBody = () => {
  const [active, seActive] = useState("All");
  const [loading, setLoading] = useState(false);
  const [loader, setLoader] = useState(true);
  const [importCourse, setImportCourse] = useState(false);
  const [openLecturer, setOpenLecturer] = useState(false);
  const [createCourse, setCreateCourse] = useState(false);
  const [editCourse, setEditCourse] = useState(false);
  const [deleteCourse, setDeleteCourse] = useState(false);
  const [importCourseActive, setImportCourseActive] = useState(false);
  const [importFile, setImportFile] = useState<File>();
  const [lecturers, setLecturers] = useState<string[]>([]);
  const [courses, setCourses] = useState<CoursesProps[]>([]);
  const [course, setCourse] = useState<CoursesProps>({ audience: "", code: "", lecturers: [], level: "", name: "", unit: "", id: "" });
  useEffect(() => {
    const fetchEventsFromFirestore = async () => {
      try {
        const queryData = query(collection(db, "courses"));
        const querySnapshot = await getDocs(queryData);

        const firebaseCourses: CoursesProps[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data() as CoursesProps;
          if (data) {
            firebaseCourses.push(data); // Add all dates from Firebase
          }
        });

        setCourses(firebaseCourses);
        setLoader(false);
      } catch (error) {
        setLoader(false);
        console.error("Error fetching events from Firestore:", error);
      }
    };

    fetchEventsFromFirestore();
  }, [importCourse, createCourse, deleteCourse, editCourse]);

  const handleCheckboxChange = (item: string, checked: boolean) => {
    if (checked) {
      // add item
      setLecturers((prev) => [...prev, item]);
    } else {
      // remove item
      setLecturers((prev) => prev.filter((lec) => lec !== item));
    }
  };

  const activeLecturers = ["Prof. Alese", "Dr. Akinwonmi", "Prof. Adewale", "Mrs. Ifedayo-Ojo", "Dr. A.O Festus", "Prof Oluwadare", "Dr Ajulo"];

  const { register, handleSubmit, control, setValue } = useForm<CreateForm>();
  const deleteCourseAction = async (courseId: string) => {
    setLoading(true);
    const courseRef = doc(db, "courses", courseId);
    await deleteDoc(courseRef);
    setLoading(false);
    setDeleteCourse(false);
    toast.success("Deleted Successfully!!!");
  };
  const createCourseAction: SubmitHandler<CreateForm> = async (e) => {
    try {
      setLoading(true);
      const newDocRef = doc(collection(db, "courses"));
      const payload = {
        id: newDocRef.id,
        name: e.name,
        code: e.code,
        audience: e.audience,
        level: e.level,
        unit: e.unit,
        lecturers,
      };

      await setDoc(newDocRef, payload);
      setLoading(false);
      setCreateCourse(false);
      setLecturers([]);
      toast.success("Created Successfully!!!");
    } catch (error) {
      console.error("Payment failed:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };
  const levels = [
    { title: "All", no: courses.length },
    { title: "100", no: courses.filter((item) => item.level === "100").length },
    { title: "200", no: courses.filter((item) => item.level === "200").length },
    { title: "300", no: courses.filter((item) => item.level === "300").length },
    { title: "400", no: courses.filter((item) => item.level === "400").length },
    { title: "500", no: courses.filter((item) => item.level === "500").length },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <div className={styles.header}>
          <h2>Courses</h2>
          <div>
            <button onClick={() => setImportCourse(true)}>
              <ImportSvg />
              Import courses
            </button>
            <button onClick={() => setCreateCourse(true)}>
              <PlusSvg />
              Add a course
            </button>
          </div>
        </div>
        <div className={styles.levels}>
          {levels?.map((item, index) => {
            return (
              <p key={index} className={item.title === active ? styles.active : ""} onClick={() => seActive(item.title)}>
                {item.title} level ({item.no})
              </p>
            );
          })}
        </div>
      </div>
      <div className={styles.body}>
        <div className={styles.tableHeader}>
          <div>
            <input type="checkbox" />
            <p>Course code</p>
          </div>
          <p>Course name</p>
          <p>Course Unit</p>
          <p>Level</p>
          <p>Lecturer(s)</p>
          <p>Audience</p>
          <p></p>
        </div>

        {loader ? (
          <LoadingSpinner />
        ) : (
          courses?.map((item, index) => {
            return (
              <div className={styles.single} key={index}>
                <div className={styles.left}>
                  <input type="checkbox" />
                  <p>{item.code}</p>
                </div>
                <p>{item.name}</p>
                <p>{item.unit}</p>
                <p>{item.level}</p>
                <div className={styles.lecturers}>
                  {item.lecturers?.map((e, index2) => (
                    <p key={index2}>
                      <UserSvg /> {e}
                    </p>
                  ))}
                </div>
                <p>{item.audience}</p>
                <div className={styles.right}>
                  <span
                    onClick={() => {
                      setDeleteCourse(true);
                      setCourse(courses.find((e) => e.code === item.code) as CoursesProps);
                    }}>
                    <DeleteSvg />
                  </span>
                  <span
                    onClick={() => {
                      setEditCourse(true);
                      setCourse(courses.find((e) => e.code === item.code) as CoursesProps);
                    }}>
                    <EditSvg />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
      {importCourse && (
        <Modal title="Import courses" closeAction={() => setImportCourse(false)}>
          <div className={styles.import}>
            <p>Your file must be in .csv format with the fields (course code, course name, course unit, audience range) in the correct order. </p>
            {importFile ? (
              <div className={styles.details}>
                <div>
                  <DocumentsSvg />
                  <p>{importFile.name}</p>
                </div>
                <label>
                  <input
                    type="file"
                    onChange={(e) => {
                      if (e.target.files) {
                        setImportFile(e.target.files[0]);
                        setImportCourseActive(true);
                      }
                    }}
                  />
                  Replace file
                </label>
              </div>
            ) : (
              <label>
                <input
                  type="file"
                  onChange={(e) => {
                    if (e.target.files) {
                      setImportFile(e.target.files[0]);
                      setImportCourseActive(true);
                    }
                  }}
                />
                Select or drop a file here
              </label>
            )}
            <div className={styles.buttons}>
              <button onClick={() => setImportCourse(false)}>Cancel</button>
              <button onClick={() => setImportCourse(false)} style={{ backgroundColor: importCourseActive ? "#034592" : "#B6D8FF" }}>
                Import courses
              </button>
            </div>
          </div>
        </Modal>
      )}
      {createCourse && (
        <Modal title="Add a course" closeAction={() => setCreateCourse(false)}>
          <form className={styles.create} onSubmit={handleSubmit(createCourseAction)}>
            <div className={styles.createForm}>
              <Input register={register} label="Course name" placeholder="e.g. Introduction to Networking" name="name" disabled={false} type="text" />
              <div className={styles.double}>
                <Input register={register} label="Course code" placeholder="e.g. CSC513" name="code" disabled={false} type="text" />
                <Select
                  control={control}
                  onChange={(e) => setValue("audience", e.target.value)}
                  name="audience"
                  register={register}
                  data={audience}
                  placeholder="Select audience range"
                  label="Audience"
                />
              </div>
              <div className={styles.double}>
                <Select
                  control={control}
                  onChange={(e) => setValue("level", e.target.value)}
                  name="level"
                  register={register}
                  data={levelData}
                  placeholder="Select level"
                  label="Course level"
                />
                <Select
                  control={control}
                  onChange={(e) => setValue("unit", e.target.value)}
                  name="unit"
                  register={register}
                  data={courseUnits}
                  placeholder="Select Course Unit"
                  label="Course Unit"
                />
              </div>
              <div className={styles.selectCover}>
                <label>Lecturers (Must be in our system)</label>
                <div className={styles.select} style={{ height: openLecturer ? 308 : "unset" }}>
                  <div className={styles.selectHead} onClick={() => setOpenLecturer(!openLecturer)}>
                    <div className={styles.selectLeft}>
                      {lecturers?.length > 0 ? (
                        lecturers?.map((item, index) => (
                          <h6 key={index}>
                            {" "}
                            <UserSvg />
                            {item}
                          </h6>
                        ))
                      ) : (
                        <p>Select lecturer(s)</p>
                      )}
                    </div>
                    <CaretDownSvg />
                  </div>
                  {openLecturer &&
                    activeLecturers?.map((item, index) => {
                      return (
                        <div className={styles.singleLecturers} key={index}>
                          <input type="checkbox" checked={lecturers.includes(item)} onChange={(e) => handleCheckboxChange(item, e.target.checked)} />
                          <p>{item}</p>
                        </div>
                      );
                    })}
                </div>
              </div>
              {/* <Select name="lecturer" register={register} data={[]} placeholder="Select lecturer(s)" label="Lecturers (Must be in our system)" /> */}
            </div>
            <div className={styles.buttons}>
              <button type="button" onClick={() => setCreateCourse(false)}>
                Cancel
              </button>
              <button type="submit" style={{ backgroundColor: "#034592" }}>
                {loading ? <Loader /> : "Add course"}
              </button>
            </div>
          </form>
        </Modal>
      )}
      <EditCourses data={course} editCourse={editCourse} closeAction={() => setEditCourse(false)} activeLecturers={activeLecturers} />
      {deleteCourse && (
        <Modal title="Delete course" closeAction={() => setDeleteCourse(false)}>
          <div className={styles.create}>
            <p>
              Are you sure you want to delete this course? <span>This action is permanent and cannot be undone.</span>{" "}
            </p>
            <div className={styles.buttons}>
              <button onClick={() => setDeleteCourse(false)}>Cancel</button>
              <button onClick={() => deleteCourseAction(course.id)} style={{ backgroundColor: "#BA110B" }}>
                {loading ? <Loader /> : "Delete course"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
