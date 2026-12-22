import { Field } from "@base-ui/react/field";
import { Icon } from "@unison/icons";
import { CheckmarkCircle02Icon, CloudUploadIcon, File01Icon, RefreshIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { useId, useRef, useState } from "react";
import type { DragEvent, ReactNode } from "react";
import { Button, IconButton } from "../../Button/Button";
import { formatNumber, useLocale, useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import { ErrorText, FieldFooter, RequiredMark } from "../shared/FieldParts";
import "../shared/Control.css";
import "./FileUpload.css";

export type FileStatus = "uploading" | "uploaded" | "error";

export interface FileItem {
  id: string;
  name: string;
  /** Size in bytes. */
  size?: number;
  status: FileStatus;
  /** 0 to 100, while uploading. */
  progress?: number;
  /** Why it failed. Defaults to the built-in "upload failed". */
  error?: ReactNode;
}

export interface FileUploadProps {
  label: ReactNode;
  hint?: ReactNode;
  /** Error about the whole field, for example "choose at least one file". */
  error?: ReactNode;
  /** The files, with their state. You own the list and the upload itself. */
  files?: ReadonlyArray<FileItem>;
  /** Called with the chosen or dropped files. */
  onFilesAdded?: (files: File[]) => void;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** Native accept string: ".pdf,.docx" or "application/pdf". */
  accept?: string;
  multiple?: boolean;
  /** Main line of the drop zone. Defaults to "Drop a file here, or click to choose". */
  title?: ReactNode;
  /** Second line: accepted formats and size. */
  description?: ReactNode;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

function sizeText(bytes: number, locale: string) {
  const units = [["gigabyte", 1e9], ["megabyte", 1e6], ["kilobyte", 1e3]] as const;
  const [unit, div] = units.find(([, d]) => bytes >= d) ?? (["byte", 1] as const);
  return formatNumber(bytes / div, locale, { style: "unit", unit, unitDisplay: "short", maximumFractionDigits: unit === "byte" ? 0 : 1 });
}

export function FileUpload({
  label, hint, error, files = [], onFilesAdded, onRemove, onRetry, accept, multiple, title, description, name, required, disabled, className,
}: FileUploadProps) {
  const w = useWords();
  const { locale } = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const descId = useId();
  const invalid = Boolean(error);
  const pick = () => { if (!disabled) inputRef.current?.click(); };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    if (disabled) return;
    const list = Array.from(e.dataTransfer.files);
    if (list.length) onFilesAdded?.(multiple ? list : list.slice(0, 1));
  };

  return (
    <Field.Root className={cx("un-field", "un-upload", className)} name={name} invalid={invalid || undefined} disabled={disabled}>
      <Field.Label className="un-field__label" nativeLabel={false} render={<span />}>
        {label}
        {required ? <RequiredMark /> : null}
      </Field.Label>
      <div
        className="un-upload__zone"
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-describedby={description ? descId : undefined}
        data-dragging={drag ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        onClick={pick}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } }}
        onDragEnter={(e) => { e.preventDefault(); if (!disabled) setDrag(true); }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false); }}
        onDrop={drop}
      >
        <span className="un-upload__icon" aria-hidden="true"><Icon icon={CloudUploadIcon} size="md" /></span>
        <span className="un-upload__title">{title ?? w.upload}</span>
        {description ? <span id={descId} className="un-upload__description">{description}</span> : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        className="un-upload__native"
        tabIndex={-1}
        aria-hidden="true"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        required={required && files.length === 0}
        onChange={(e) => {
          const list = Array.from(e.currentTarget.files ?? []);
          if (list.length) onFilesAdded?.(list);
          e.currentTarget.value = "";
        }}
      />
      {files.length ? (
        <ul className="un-upload__list">
          {files.map((f) => (
            <li key={f.id} className="un-upload__file" data-status={f.status}>
              <span className="un-upload__file-icon" aria-hidden="true">
                <Icon icon={f.status === "uploaded" ? CheckmarkCircle02Icon : File01Icon} size="md" />
              </span>
              <div className="un-upload__file-body">
                <span className="un-upload__file-name" dir="auto">{f.name}</span>
                <span className="un-upload__file-meta">
                  {f.status === "uploading" ? <span>{w.uploading} · {formatNumber((f.progress ?? 0) / 100, locale, { style: "percent" })}</span> : null}
                  {f.status === "error" ? <span className="un-upload__file-error" role="alert"><ErrorText>{f.error ?? w.uploadFailed}</ErrorText></span> : null}
                  {f.size != null && f.status !== "error" ? <span>{sizeText(f.size, locale)}</span> : null}
                </span>
                {f.status === "uploading" ? (
                  <div className="un-upload__bar" role="progressbar" aria-label={f.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(f.progress ?? 0)}>
                    <span className="un-upload__bar-fill" style={{ inlineSize: `${Math.min(100, Math.max(0, f.progress ?? 0))}%` }} />
                  </div>
                ) : null}
              </div>
              {f.status === "error" && onRetry ? (
                <Button variant="ghost" size="sm" startIcon={<Icon icon={RefreshIcon} size="sm" />} onClick={() => onRetry(f.id)}>{w.retry}</Button>
              ) : null}
              {onRemove ? (
                <IconButton size="sm" label={`${w.remove} ${f.name}`} icon={<Icon icon={Cancel01Icon} size="sm" />} onClick={() => onRemove(f.id)} />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      <FieldFooter hint={hint} error={error} />
    </Field.Root>
  );
}
