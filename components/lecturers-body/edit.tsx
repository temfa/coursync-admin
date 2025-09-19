/* eslint-disable react-hooks/exhaustive-deps */
import React, { FC, useEffect, useState } from "react";
import styles from "./styles.module.css";
import { Modal } from "../modal";
import { SubmitHandler, useForm } from "react-hook-form";
import Input from "../input";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/utils/firebase";
import { toast } from "react-toastify";
import { Loader } from "../loader";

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

type Props = {
  editLecturer: boolean;
  closeAction: () => void;
  data: LecturerType;
};

export const EditLecturers: FC<Props> = ({ editLecturer, closeAction, data }) => {
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue } = useForm<CreateForm>();

  useEffect(() => {
    setValue("name", data.name);
    setValue("department", data.department);
    setValue("email", data.email);
    setValue("id", data.lecturerId);
  }, [data]);

  const submit: SubmitHandler<CreateForm> = async (e) => {
    try {
      setLoading(true);
      const payload = {
        id: data.id,
        name: e.name,
        department: e.department,
        email: e.email,
        lecturerId: e.id,
      };

      const docRef = doc(db, "lecturers", data.id);

      // overwrite or merge
      await setDoc(docRef, payload, { merge: true });
      setLoading(false);
      closeAction();
      toast.success("Edited Successfully!!!");
    } catch (error) {
      console.error("Payment failed:", error);
      toast.error("Something went wrong. Please try again.");
      setLoading(false);
    }
  };
  return (
    editLecturer && (
      <Modal title="Edit course" closeAction={closeAction}>
        <form className={styles.create} onSubmit={handleSubmit(submit)}>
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
            <button onClick={closeAction}>Cancel</button>
            <button style={{ backgroundColor: "#034592" }}>{loading ? <Loader /> : "Edit lecturer"}</button>
          </div>
        </form>
      </Modal>
    )
  );
};
