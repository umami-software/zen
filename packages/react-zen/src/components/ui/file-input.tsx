import * as SDK from "@ui-sdk/react/file-input"
import { UploadIcon, XIcon } from "lucide-react"
import type { ComponentProps } from "react"

export function FileInput({
  children,
  ...props
}: ComponentProps<typeof SDK.FileInput>) {
  return (
    <SDK.FileInput role="group" {...props}>
      {children ?? (
        <>
          <SDK.FileInputDropzone>
            <UploadIcon className="zen-file-input-upload-icon" aria-hidden />
            <span>
              Drop or paste {props.multiple ? "files" : "a file"} here
            </span>
            <SDK.FileInputTrigger>
              {props.multiple ? "Choose files" : "Choose file"}
            </SDK.FileInputTrigger>
          </SDK.FileInputDropzone>
          <SDK.FileInputList aria-label="Selected files">
            <SDK.FileInputItem>
              {({ file }) => (
                <>
                  <span className="zen-file-input">{file.name}</span>
                  <span className="zen-file-input-name">
                    {SDK.formatFileSize(file.size)}
                  </span>
                  <SDK.FileInputItemRemove aria-label={`Remove ${file.name}`}>
                    <XIcon className="zen-file-input-xicon" aria-hidden />
                  </SDK.FileInputItemRemove>
                </>
              )}
            </SDK.FileInputItem>
          </SDK.FileInputList>
        </>
      )}
    </SDK.FileInput>
  )
}
