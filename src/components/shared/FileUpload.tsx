import React, { useRef, useState } from 'react';
import { UploadCloud, File, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface FileUploadProps {
  label?: string;
  accept?: string;
  maxSizeMb?: number;
  onFileSelect?: (file: File) => void;
  className?: string;
  error?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  label,
  accept = '.pdf,.docx,.txt,.png,.jpg',
  maxSizeMb = 10,
  onFileSelect,
  className,
  error: controlledError,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setErrorMessage(null);
    if (file.size > maxSizeMb * 1024 * 1024) {
      setErrorMessage(`File size exceeds maximum limit of ${maxSizeMb}MB.`);
      return;
    }
    setSelectedFile(file);
    onFileSelect?.(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const error = controlledError || errorMessage;

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}

      {selectedFile ? (
        <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-[var(--accent-subtle)] text-[var(--accent-primary)]">
              <File className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-medium text-[var(--text-primary)]">{selectedFile.name}</div>
              <div className="text-2xs text-[var(--text-muted)]">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedFile(null)}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Remove selected file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center rounded-[var(--radius-md)] border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] p-6 text-center transition-colors',
            dragActive && 'border-[var(--accent-primary)] bg-[var(--accent-subtle)]',
            error && 'border-[var(--color-danger)]'
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            className="hidden"
          />
          <UploadCloud className="h-8 w-8 text-[var(--text-muted)] mb-2" />
          <p className="text-xs font-medium text-[var(--text-primary)]">
            Click to upload or drag and drop
          </p>
          <p className="mt-1 text-2xs text-[var(--text-muted)]">
            Accepted: {accept} (Max: {maxSizeMb}MB)
          </p>
        </div>
      )}

      {error && (
        <p className="mt-1 text-xs text-[var(--color-danger)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};
