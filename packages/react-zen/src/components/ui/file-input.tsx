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
            <UploadIcon className="size-5 text-muted-foreground" aria-hidden />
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
                  <span className="min-w-0 flex-1 truncate">{file.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {SDK.formatFileSize(file.size)}
                  </span>
                  <SDK.FileInputItemRemove aria-label={`Remove ${file.name}`}>
                    <XIcon className="size-4" aria-hidden />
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
