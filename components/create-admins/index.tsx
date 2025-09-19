"use client";
import React, { useState } from "react";
import styles from "./styles.module.css";
import Input from "../input";
import { Loader } from "../loader";
import { SubmitHandler, useForm } from "react-hook-form";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/utils/firebase";
import { toast } from "react-toastify";

type CreateForm = {
  email: string;
  password: string;
};

export const CreateAdmin = () => {
  const { register, handleSubmit, reset } = useForm<CreateForm>();
  const [loading, setLoading] = useState(false);

  const submit: SubmitHandler<CreateForm> = (e) => {
    setLoading(true);
    if (e.email.split("@")[1] !== "futa.edu.ng") {
      toast.error("Email must be a Futa email");
      setLoading(false);
    } else {
      createUserWithEmailAndPassword(auth, e.email, e.password)
        .then((userCredential) => {
          // Signed up
          const user = userCredential.user;
          console.log(user);
          toast.success("Admin Create Successfully");
          reset();
          setLoading(false);
          // ...
        })
        .catch((error) => {
          setLoading(false);
          toast.error(error.message);
          // ..
        });
    }
  };

  return (
    <div className={styles.container}>
      <form className={styles.create} onSubmit={handleSubmit(submit)}>
        <h2>Create Admin</h2>
        <div className={styles.createForm}>
          <Input register={register} label="Email" placeholder="e.g. admin@futa.edu.ng" name="email" disabled={false} type="email" />
          <Input register={register} label="Password" placeholder="******" name="password" disabled={false} type="password" />
        </div>
        <div className={styles.buttons}>
          <button type="submit" style={{ backgroundColor: "#034592" }}>
            {loading ? <Loader /> : "Create Admin"}
          </button>
        </div>
      </form>
    </div>
  );
};
