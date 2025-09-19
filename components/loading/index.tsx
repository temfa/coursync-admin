import React from "react";
import styles from "./styles.module.css";
import { ScaleLoader } from "react-spinners";

export const LoadingSpinner = () => {
  return (
    <div className={styles.container}>
      <ScaleLoader color="#034592" width={4} />
    </div>
  );
};
