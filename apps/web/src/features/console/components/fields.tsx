"use client"

import type { ReactNode } from "react"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectItem, SelectLabel, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { TestVessel } from "../types"

/** Isian angka dengan batas yang sama seperti skema API. */
export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  optional,
  description,
  className,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  min: number
  max: number
  step?: number | "any"
  /** Boleh kosong. Isinya menjadi placeholder yang menjelaskan nilai bawaan. */
  optional?: string
  description?: string
  className?: string
}) {
  const range = `${min} sampai ${max}`
  return (
    <Field className={className}>
      <FieldLabel>{label}</FieldLabel>
      <Input
        type="number"
        inputMode={min < 0 ? undefined : "decimal"}
        min={min}
        max={max}
        step={step ?? 1}
        required={!optional}
        placeholder={optional}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="tabular-nums"
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError match="valueMissing">Isi angka {range}</FieldError>
      <FieldError match="badInput">Isi angka {range}</FieldError>
      <FieldError match="rangeUnderflow">Minimal {min}</FieldError>
      <FieldError match="rangeOverflow">Maksimal {max}</FieldError>
      <FieldError match="stepMismatch">Gunakan angka bulat</FieldError>
    </Field>
  )
}

export function SelectField<T extends string>({
  label,
  placeholder,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string
  placeholder?: string
  value: T | null
  options: ReadonlyArray<{ value: T; label: string; icon?: ReactNode }>
  onChange: (value: T) => void
  disabled?: boolean
}) {
  return (
    <Field>
      <Select items={options} value={value} onValueChange={(next) => next !== null && onChange(next as T)} disabled={disabled}>
        <SelectLabel>{label}</SelectLabel>
        <SelectTrigger className="tabular-nums">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectPopup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <span className="flex items-center gap-2 tabular-nums">
                {option.icon}
                {option.label}
              </span>
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </Field>
  )
}

export function VesselField({ vessels, value, onChange }: { vessels: TestVessel[]; value: string | null; onChange: (id: string) => void }) {
  return (
    <SelectField
      label="Kapal uji"
      placeholder={vessels.length > 0 ? "Pilih kapal uji" : "Belum ada kapal uji"}
      disabled={vessels.length === 0}
      value={value}
      options={vessels.map((v) => ({ value: v.id, label: v.name ? `${v.name}, MMSI ${v.mmsi}` : `MMSI ${v.mmsi}` }))}
      onChange={onChange}
    />
  )
}
