/* eslint-disable react-hooks/exhaustive-deps */
import React, { FC, useEffect, useState } from "react";
import styles from "./styles.module.css";
import { Modal } from "../modal";
import { SubmitHandler, useForm } from "react-hook-form";
import Input from "../input";
import { Select } from "../select";
import { UserSvg } from "@/svgs/user";
import { CaretDownSvg } from "@/svgs/caret-down";
import { courseUnits, levelData, audience } from "@/utils/data";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/utils/firebase";
import { toast } from "react-toastify";
import { Loader } from "../loader";

type CreateForm = {
  name: string;
  code: string;
  audience: string;
  level: string;
  unit: string;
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

type Props = {
  editCourse: boolean;
  closeAction: () => void;
  data: CoursesProps;
  activeLecturers: string[];
};

export const EditCourses: FC<Props> = ({ editCourse, closeAction, data, activeLecturers }) => {
  const [lecturers, setLecturers] = useState<string[]>([]);
  const [openLecturer, setOpenLecturer] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, control } = useForm<CreateForm>();

  useEffect(() => {
    setValue("name", data.name);
    setValue("audience", data.audience);
    setValue("code", data.code);
    setValue("level", data.level);
    setValue("unit", data.unit);
    setLecturers(data.lecturers);
  }, [data]);

  const handleCheckboxChange = (item: string, checked: boolean) => {
    if (checked) {
      // add item
      setLecturers((prev) => [...prev, item]);
    } else {
      // remove item
      setLecturers((prev) => prev.filter((lec) => lec !== item));
    }
  };

  const submit: SubmitHandler<CreateForm> = async (e) => {
    try {
      setLoading(true);
      const payload = {
        id: data.id,
        name: e.name,
        code: e.code,
        audience: e.audience,
        level: e.level,
        unit: e.unit,
        lecturers,
      };
      const docRef = doc(db, "courses", data.id);

      // overwrite or merge
      await setDoc(docRef, payload, { merge: true });
      setLoading(false);
      closeAction();
      setLecturers([]);
      toast.success("Edited Successfully!!!");
    } catch (error) {
      console.error("Payment failed:", error);
      toast.error("Something went wrong. Please try again.");
      setLoading(false);
    }
  };
  return (
    editCourse && (
      <Modal title="Edit course" closeAction={closeAction}>
        <form className={styles.create} onSubmit={handleSubmit(submit)}>
          <div className={styles.createForm}>
            <Input register={register} label="Course name" placeholder="e.g. Introduction to Networking" name="name" disabled={false} type="text" />
            <div className={styles.double}>
              <Input register={register} label="Course code" placeholder="e.g. CSC513" name="code" disabled={false} type="text" />
              <Select
                name="audience"
                register={register}
                data={audience}
                placeholder="Select audience range"
                label="Audience"
                control={control}
                onChange={(e) => setValue("audience", e.target.value)}
              />
            </div>
            <div className={styles.double}>
              <Select
                name="level"
                register={register}
                data={levelData}
                placeholder="Select level"
                label="Course level"
                control={control}
                onChange={(e) => setValue("level", e.target.value)}
              />
              <Select
                name="unit"
                register={register}
                data={courseUnits}
                placeholder="Select Course Unit"
                label="Course Unit"
                control={control}
                onChange={(e) => setValue("unit", e.target.value)}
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
          </div>
          <div className={styles.buttons}>
            <button onClick={closeAction}>Cancel</button>
            <button style={{ backgroundColor: "#034592" }}>{loading ? <Loader /> : "Update course"}</button>
          </div>
        </form>
      </Modal>
    )
  );
};
