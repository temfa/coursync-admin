import React, { ReactNode } from "react";
import styles from "./styles.module.css";
import { CloseSvg } from "@/svgs/close";

export const Modal = ({ title, children, closeAction }: { title: string; children: ReactNode; closeAction: () => void }) => {
  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.header}>
          <h2>{title}</h2>
          <CloseSvg action={closeAction} />
        </div>
        {children}
      </div>
    </div>
  );
};
