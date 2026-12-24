import * as SDK from "@ui-sdk/react/rating"
import { StarIcon } from "lucide-react"
import type { ComponentProps } from "react"

export function Rating({
  children,
  ...props
}: ComponentProps<typeof SDK.Rating>) {
  return (
    <SDK.Rating {...props}>
      {children ?? (
        <SDK.RatingItem>
          <StarIcon
            aria-hidden
            className="size-full fill-muted stroke-muted-foreground"
          />
          <StarIcon
            aria-hidden
            className="absolute inset-0 size-full fill-current"
            data-zen="rating-fill"
          />
        </SDK.RatingItem>
      )}
    </SDK.Rating>
  )
}
