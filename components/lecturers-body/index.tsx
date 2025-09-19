"use client";
import React, { useEffect, useState } from "react";
import styles from "./styles.module.css";
import { PlusSvg } from "@/svgs/plus";
import { DeleteSvg } from "@/svgs/delete";
import { EditSvg } from "@/svgs/edit";
import { Modal } from "../modal";
import Input from "../input";
// import { Select } from "../select";
import { SubmitHandler, useForm } from "react-hook-form";
import { collection, deleteDoc, doc, getDocs, query, setDoc } from "firebase/firestore";
import { toast } from "react-toastify";
import { db } from "@/utils/firebase";
import { Loader } from "../loader";
import { EditLecturers } from "./edit";

type CreateForm = {
  name: string;
  email: string;
  id: string;
  department: string;
};

type LecturerType = {
  name: string;
  email: string;
  id: string;
  department: string;
  lecturerId: string;
};

export const LecturersBody = () => {
  const [createLecturer, setCreateLecturer] = useState(false);
  const [deleteLecturer, setDeleteLecturer] = useState(false);
  const [editLecturer, setEditLecturer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lecturers, setLecturers] = useState<LecturerType[]>([]);
  const [lecturer, setLecturer] = useState<LecturerType>({ name: "", email: "", id: "", department: "", lecturerId: "" });

  const { register, handleSubmit } = useForm<CreateForm>();
  useEffect(() => {
    const fetchEventsFromFirestore = async () => {
      try {
        const queryData = query(collection(db, "lecturers"));
        const querySnapshot = await getDocs(queryData);

        const firebaseCourses: LecturerType[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data() as LecturerType;
          if (data) {
            firebaseCourses.push(data); // Add all dates from Firebase
          }
        });

        setLecturers(firebaseCourses);
        // setLoading(false);
      } catch (error) {
        // setLoading(false);
        console.error("Error fetching events from Firestore:", error);
      }
    };

    fetchEventsFromFirestore();
  }, []);
  const createLecturerAction: SubmitHandler<CreateForm> = async (e) => {
    try {
      setLoading(true);
      const newDocRef = doc(collection(db, "lecturers"));
      const payload = {
        id: newDocRef.id,
        name: e.name,
        department: e.department,
        email: e.email,
        lecturerId: e.id,
      };

      await setDoc(newDocRef, payload);
      setLoading(false);
      setCreateLecturer(false);
      toast.success("Created Successfully!!!");
    } catch (error) {
      console.error("Payment failed:", error);
      toast.error("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const deleteCourseAction = async (courseId: string) => {
    setLoading(true);
    const courseRef = doc(db, "courses", courseId);
    await deleteDoc(courseRef);
    setLoading(false);
    setDeleteLecturer(false);
    toast.success("Deleted Successfully!!!");
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Lecturers</h2>
        <button onClick={() => setCreateLecturer(true)}>
          <PlusSvg />
          Add a lecturer
        </button>
      </div>
      <div className={styles.body}>
        <div className={styles.tableHeader}>
          <div>
            <input type="checkbox" />
            <p>Name</p>
          </div>
          <p>Email</p>
          <p>Department</p>
          <p>Unique ID</p>
          <p></p>
        </div>
        {lecturers?.map((item, index) => {
          return (
            <div className={styles.single} key={index}>
              <div className={styles.left}>
                <input type="checkbox" />
                <div>
                  <h2>{item.name}</h2>
                </div>
              </div>
              <p>{item.email}</p>
              {/* <div className={styles.lecturers}>
                {item.courses?.map((e, index2) => (
                  <p key={index2}>{e}</p>
                ))}
              </div> */}
              <p>{item.department}</p>
              <p>{item.lecturerId}</p>
              <div className={styles.right}>
                <span
                  onClick={() => {
                    setDeleteLecturer(true);
                    setLecturer(lecturers.find((e) => e.lecturerId === item.lecturerId) as LecturerType);
                  }}>
                  <DeleteSvg />
                </span>
                <span
                  onClick={() => {
                    setEditLecturer(true);
                    setLecturer(lecturers.find((e) => e.lecturerId === item.lecturerId) as LecturerType);
                  }}>
                  <EditSvg />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {createLecturer && (
        <Modal title="Add lecturer" closeAction={() => setCreateLecturer(false)}>
          <form className={styles.create} onSubmit={handleSubmit(createLecturerAction)}>
            <div className={styles.createForm}>
              <Input register={register} label="Lecturer name" placeholder="e.g. Mrs. Ifedayo-Ojo B. A." name="name" disabled={false} type="text" />
              <Input register={register} label="Lecturer’s email address" placeholder="e.g. ifedayoojo14@futa.edu.ng" name="email" disabled={false} type="text" />
              <Input register={register} label="Lecturer’s Unique ID" placeholder="e.g. " name="id" disabled={false} type="text" />
              <Input register={register} label="Department" placeholder="e.g. Computer Science" name="department" disabled={false} type="text" />
              {/* <Select
                name="courses"
                register={register}
                data={[]}
                placeholder="Select lecturer(s)"
                label="Lecturers (Must be in our system)"
                control={control}
                onChange={(e) => setValue("courses", e.target.value)}
              /> */}
            </div>
            <div className={styles.buttons}>
              <button onClick={() => setCreateLecturer(false)}>Cancel</button>
              <button style={{ backgroundColor: "#034592" }}>{loading ? <Loader /> : "Add lecturer"}</button>
            </div>
          </form>
        </Modal>
      )}
      <EditLecturers data={lecturer} editLecturer={editLecturer} closeAction={() => setEditLecturer(false)} />
      {deleteLecturer && (
        <Modal title="Delete Lecturer" closeAction={() => setDeleteLecturer(false)}>
          <div className={styles.create}>
            <p>
              Are you sure you want to delete this Lecturer? <span>This action is permanent and cannot be undone.</span>{" "}
            </p>
            <div className={styles.buttons}>
              <button onClick={() => setDeleteLecturer(false)}>Cancel</button>
              <button onClick={() => deleteCourseAction(lecturer.lecturerId)} style={{ backgroundColor: "#BA110B" }}>
                {loading ? <Loader /> : "Delete Lecturer"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
