"use client";
import React from "react";
import styles from "./styles.module.css";
import { FieldValues } from "react-hook-form";
import { InputProps } from "@/utils/type";

const Input = <T extends FieldValues>({ name, label, type, placeholder, register, rules, disabled, onInput, onKeyDown }: InputProps<T>) => {
  return (
    <div className={styles.formGroup}>
      <label htmlFor={name}>{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        {...(register && register(name, rules))}
        disabled={disabled}
        onInput={onInput}
        onKeyDown={onKeyDown}
        style={{ color: disabled ? "#FFFFFF99" : "98A2B3" }}
      />
    </div>
  );
};

export default Input;
