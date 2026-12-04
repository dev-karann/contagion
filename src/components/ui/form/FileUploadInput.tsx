'use client'

import React, { useState, useRef } from 'react'
import { UploadCloud, FileText, CheckCircle2, X } from 'lucide-react'

export interface FileUploadInputProps {
  id?: string
  name?: string
  accept?: string
  maxSizeMB?: number
  value?: File | null
  onChange?: (file: File | null) => void
  hasError?: boolean
  description?: string
  sizeVariant?: 'sm' | 'lg'
}

export const FileUploadInput: React.FC<FileUploadInputProps> = ({
  id,
  name,
  accept = '.pdf,.doc,.docx',
  maxSizeMB = 10,
  value,
  onChange,
  hasError = false,
  description = 'PDF or DOCX document (Max 10MB)',
  sizeVariant = 'lg',
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(value || null)
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const isSm = sizeVariant === 'sm'

  const handleFile = (file: File | null) => {
    setSelectedFile(file)
    if (onChange) {
      onChange(file)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="file"
        accept={accept}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0])
          }
        }}
        className="sr-only"
      />

      {!selectedFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-[16px] transition-all cursor-pointer flex flex-col items-center justify-center text-center ${
            isSm ? 'p-3' : 'p-6'
          } ${
            isDragging
              ? 'border-blue-600 bg-blue-50/60'
              : hasError
                ? 'border-[#c2410c] bg-orange-50/30'
                : 'border-[var(--line-2)] bg-white/70 hover:bg-white hover:border-slate-400'
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-[var(--ink)] mb-2">
            <UploadCloud className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-[var(--ink)] block">
            Click to upload or drag &amp; drop
          </span>
          <span className="text-[11px] text-[var(--dim)] mt-0.5 block">
            {description}
          </span>
        </div>
      ) : (
        <div className="p-3.5 rounded-[14px] border border-[var(--line-2)] bg-white flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-semibold text-[var(--ink)] truncate block">
                {selectedFile.name}
              </span>
              <span className="text-[10px] font-mono text-[var(--dim)] block">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · Ready
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleFile(null)}
            className="p-1 rounded-full text-[var(--dim)] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
            title="Remove document"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}

export default FileUploadInput
