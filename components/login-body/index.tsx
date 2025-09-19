"use client";
import React, { useState } from "react";
import styles from "./styles.module.css";
import Input from "../input";
import { SubmitHandler, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { Loader } from "../loader";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/utils/firebase";

type CreateForm = {
  email: string;
  password: string;
};

export const LoginBody = () => {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm<CreateForm>();
  const router = useRouter();

  const submit: SubmitHandler<CreateForm> = (e) => {
    setLoading(true);

    if (e.email.split("@")[1] !== "futa.edu.ng") {
      toast.error("Email must be a Futa email");
      setLoading(false);
    } else {
      signInWithEmailAndPassword(auth, e.email, e.password)
        .then((userCredential) => {
          // Signed in
          setLoading(false);
          const user = userCredential.user;
          if (e.email === "admin@futa.edu.ng") localStorage.setItem("user", "superAdmin");
          else localStorage.setItem("user", "admin");
          console.log(user);
          router.push("/schedules");
          // ...
        })
        .catch((error) => {
          setLoading(false);
          toast.error(error.message);
        });
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className={styles.container}>
      <h2>Sign in as an administrator</h2>
      <Input register={register} label="Email address" placeholder="name@example.com" name="email" disabled={false} type="email" />
      <Input register={register} label="Password" placeholder="Enter password" name="password" disabled={false} type="password" />
      <button type="submit">{loading ? <Loader /> : "Sign In"}</button>
    </form>
  );
};
