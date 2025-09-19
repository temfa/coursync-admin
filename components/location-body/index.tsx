"use client";
import React, { useState } from "react";
import styles from "./styles.module.css";
import { PlusSvg } from "@/svgs/plus";
import { DeleteSvg } from "@/svgs/delete";
import { EditSvg } from "@/svgs/edit";
import { Modal } from "../modal";
import Input from "../input";
import { Select } from "../select";
import { SubmitHandler, useForm } from "react-hook-form";
import { audience } from "@/utils/data";
import { collection, doc, setDoc } from "firebase/firestore";
import { db } from "@/utils/firebase";
import { toast } from "react-toastify";
import { Loader } from "../loader";

type CreateForm = {
  name: string;
  capacity: string;
};

export const locationData = [
  {
    name: "ETF",
    capacity: "51-100",
  },
  {
    name: "SOC ",
    capacity: "101-150",
  },
  {
    name: "1,000 Capacity (1K CAP)",
    capacity: "151-1000",
  },
  {
    name: "Education Trust Fund building (ETF)",
    capacity: "201-300",
  },
  {
    name: "SOC 3-in-1 A",
    capacity: "301-500",
  },
  {
    name: "SOC 3-in-1 B",
    capacity: "501-1000",
  },
  {
    name: "IFS Lab",
    capacity: "51-100",
  },
  {
    name: "Middle Lab",
    capacity: "51-100",
  },
  {
    name: "SOC main lab",
    capacity: "51-100",
  },
];

export const LocationBody = () => {
  const [loading, setLoading] = useState(false);
  const [deleteLocation, setDeleteLocation] = useState(false);
  const [createLocation, setCreateLocation] = useState(false);
  const [editLocation, setEditLocation] = useState(false);

  const { register, control, setValue, handleSubmit } = useForm<CreateForm>();

  const submit: SubmitHandler<CreateForm> = async (e) => {
    try {
      setLoading(true);
      const newDocRef = doc(collection(db, "location"));
      const payload = {
        id: newDocRef.id,
        name: e.name,
        capacity: e.capacity,
      };

      await setDoc(newDocRef, payload);
      setLoading(false);
      setCreateLocation(false);
      toast.success("Created Successfully!!!");
    } catch (error) {
      console.error("Payment failed:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Locations</h2>
        <button onClick={() => setCreateLocation(true)}>
          <PlusSvg />
          Add a location
        </button>
      </div>
      <div className={styles.body}>
        <div className={styles.tableHeader}>
          <p>Location name</p>
          <p>Audience</p>
          <p></p>
        </div>
        {locationData?.map((item, index) => {
          return (
            <div className={styles.single} key={index}>
              <h3>{item.name}</h3>
              <p>{item.capacity}</p>
              <div className={styles.right}>
                <span onClick={() => setDeleteLocation(true)}>
                  <DeleteSvg />
                </span>
                <span onClick={() => setEditLocation(true)}>
                  <EditSvg />
                </span>
              </div>
            </div>
          );
        })}
      </div>
      {createLocation && (
        <Modal title="AAdd new location" closeAction={() => setCreateLocation(false)}>
          <form onSubmit={handleSubmit(submit)} className={styles.create}>
            <div className={styles.createForm}>
              <Input register={register} label="Location name" placeholder="SOC 3-in-1 B" name="name" disabled={false} type="text" />
              <Select
                name="capacity"
                register={register}
                data={audience}
                placeholder="200-300"
                label="Capacity"
                control={control}
                onChange={(e) => setValue("capacity", e.target.value)}
              />
            </div>
            <div className={styles.buttons}>
              <button onClick={() => setCreateLocation(false)}>Cancel</button>
              <button onClick={() => setCreateLocation(false)} style={{ backgroundColor: "#034592" }}>
                {loading ? <Loader /> : "Add location"}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {editLocation && (
        <Modal title="Edit location" closeAction={() => setEditLocation(false)}>
          <div className={styles.create}>
            <div className={styles.createForm}>
              <Input register={register} label="Location name" placeholder="SOC 3-in-1 B" name="name" disabled={false} type="text" />
              <Select
                name="capacity"
                register={register}
                data={audience}
                placeholder="200-300"
                label="Capacity"
                control={control}
                onChange={(e) => setValue("capacity", e.target.value)}
              />
            </div>
            <div className={styles.buttons}>
              <button onClick={() => setEditLocation(false)}>Cancel</button>
              <button onClick={() => setEditLocation(false)} style={{ backgroundColor: "#034592" }}>
                Save
              </button>
            </div>
          </div>
        </Modal>
      )}
      {deleteLocation && (
        <Modal title="Delete Location" closeAction={() => setDeleteLocation(false)}>
          <div className={styles.create}>
            <p>
              Are you sure you want to delete this location? <span>This action is permanent and cannot be undone.</span>
            </p>
            <div className={styles.buttons}>
              <button onClick={() => setDeleteLocation(false)}>Cancel</button>
              <button onClick={() => setDeleteLocation(false)} style={{ backgroundColor: "#BA110B" }}>
                Delete Location
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
