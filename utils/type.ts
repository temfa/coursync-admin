import { ChangeEventHandler, FormEventHandler, KeyboardEventHandler } from "react";
import { Control, DeepMap, FieldError, FieldValues, Path, RegisterOptions, UseFormRegister } from "react-hook-form";

export type Select = {
  title: string;
  value: string;
};

export interface InputProps<T extends FieldValues> {
  name: Path<T>;
  register: UseFormRegister<T>;
  label: string;
  type?: string;
  control?: Control<T>;
  placeholder: string;
  rules?: RegisterOptions<T, Path<T>>;
  errors?: Partial<DeepMap<T, FieldError>>;
  disabled?: boolean;
  onInput?: FormEventHandler<HTMLInputElement>;
  onChange?: ChangeEventHandler<HTMLSelectElement>;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  data?: Select[];
}
