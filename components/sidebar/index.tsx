"use client";
import React, { useEffect, useState } from "react";
import styles from "./styles.module.css";
import { sidebarNav } from "@/utils/data";
import Link from "next/link";
import { AdminSvg } from "@/svgs/admin";
import { LogoutSvg } from "@/svgs/logout";
import { usePathname } from "next/navigation";
import { LecturersSvg } from "@/svgs/lecturers";

export const Sidebar = () => {
  const [user, setUser] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    setUser(stored);
  }, []);
  const pathname = usePathname();
  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <h2>coursync</h2>
        <div>
          {sidebarNav?.map((item, index) => {
            return (
              <Link href={item.link} key={index} className={pathname === item.link ? styles.active : ""}>
                {item.icon} {item.title}
              </Link>
            );
          })}
          {user === "superAdmin" && (
            <Link href="create" className={pathname === "/create" ? styles.active : ""}>
              <LecturersSvg /> Create Admin
            </Link>
          )}
        </div>
      </div>
      <div className={styles.bottom}>
        <div className={styles.admin}>
          <div>
            <AdminSvg />
            <p>Administrator</p>
          </div>
          <LogoutSvg />
        </div>
      </div>
    </div>
  );
};
