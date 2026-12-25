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
          <StarIcon aria-hidden className="zen-rating-star-icon" />
          <StarIcon
            aria-hidden
            className="zen-rating-star-icon--filled"
            data-zen="rating-fill"
          />
        </SDK.RatingItem>
      )}
    </SDK.Rating>
  )
}
