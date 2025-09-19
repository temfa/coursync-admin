"use client";
import React, { ReactNode } from "react";
import styles from "./styles.module.css";
import { Sidebar } from "@/components/sidebar";
import { usePathname } from "next/navigation";

export const DashboardLayout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  return pathname === "/" ? (
    <div className={styles.login}>
      <h2>coursync</h2>
      <div className={styles.loginBody}>{children}</div>
    </div>
  ) : (
    <div className={styles.container}>
      <Sidebar />
      <div className={styles.body}>{children}</div>
    </div>
  );
};
