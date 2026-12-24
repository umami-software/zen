"use client"

import * as SDK from "@ui-sdk/react/carousel"
import { cn } from "cn"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import * as React from "react"
import type { PartProps } from "@/components/lib/parts"
import { Button } from "@/components/ui/button"

export {
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselPlayToggle,
  createCarouselController,
} from "@ui-sdk/react/carousel"
export type CarouselApi = SDK.CarouselController

type CarouselProps = PartProps<typeof SDK.Carousel> & {
  opts?: Pick<
    SDK.CarouselOptions,
    "loop" | "align" | "skipSnaps" | "dragFree"
  > & {
    startIndex?: number
    watchDrag?: boolean
    slidesToScroll?: SDK.CarouselSlidesPerPage
  }
  setApi?: (api: CarouselApi) => void
}

const CarouselContext = React.createContext<{
  api: CarouselApi
  orientation: SDK.CarouselOrientation
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
} | null>(null)

export function useCarousel() {
  const context = React.useContext(CarouselContext)
  if (!context)
    throw new Error("useCarousel must be used within a <Carousel />")
  return context
}

export function Carousel({
  controller,
  opts,
  setApi,
  className,
  children,
  ...props
}: CarouselProps) {
  const [internal] = React.useState(SDK.createCarouselController)
  const api = controller ?? internal
  React.useEffect(() => {
    setApi?.(api)
  }, [api, setApi])

  return (
    <SDK.Carousel
      aria-label="Slides"
      loop={opts?.loop}
      align={opts?.align}
      dragFree={opts?.dragFree}
      drag={opts?.watchDrag}
      skipSnaps={opts?.skipSnaps}
      slidesPerPage={opts?.slidesToScroll}
      defaultPage={(opts?.startIndex ?? 0) + 1}
      {...props}
      controller={api}
      className={cn("relative", className)}
    >
      {({ orientation, canPrevious, canNext }) => (
        <CarouselContext.Provider
          value={{
            api,
            orientation,
            scrollPrev: () => api.previous(),
            scrollNext: () => api.next(),
            canScrollPrev: canPrevious,
            canScrollNext: canNext,
          }}
        >
          {children}
        </CarouselContext.Provider>
      )}
    </SDK.Carousel>
  )
}

export function CarouselContent({
  className,
  ...props
}: PartProps<typeof SDK.CarouselContent>) {
  return (
    <SDK.CarouselViewport className="no-scrollbar data-[orientation=vertical]:h-full">
      <SDK.CarouselContent
        className={cn(
          "data-[orientation=horizontal]:-ml-4 data-[orientation=vertical]:-mt-4 data-[orientation=vertical]:h-full",
          className
        )}
        {...props}
      />
    </SDK.CarouselViewport>
  )
}

export function CarouselItem({
  className,
  ...props
}: PartProps<typeof SDK.CarouselItem>) {
  return (
    <SDK.CarouselItem
      className={cn(
        "min-h-0 min-w-0 grow-0 basis-full data-[orientation=horizontal]:pl-4 data-[orientation=vertical]:pt-4",
        className
      )}
      {...props}
    />
  )
}

type StepProps = React.ComponentProps<typeof Button>

function CarouselStep({
  next,
  className,
  variant = "outline",
  size = "icon-sm",
  children,
  ...props
}: StepProps & { next: boolean }) {
  const { orientation } = useCarousel()
  const Step = next ? SDK.CarouselNext : SDK.CarouselPrevious
  const Icon = next ? ChevronRightIcon : ChevronLeftIcon
  return (
    <Step
      render={<Button variant={variant} size={size} {...props} />}
      className={cn(
        "absolute touch-manipulation rounded-full aria-disabled:opacity-50",
        orientation === "horizontal"
          ? ["inset-y-0 my-auto", next ? "-right-12" : "-left-12"]
          : [
              "left-1/2 -translate-x-1/2 rotate-90",
              next ? "-bottom-12" : "-top-12",
            ],
        className
      )}
    >
      {children ?? (
        <>
          <Icon />
          <span className="sr-only">
            {next ? "Next slide" : "Previous slide"}
          </span>
        </>
      )}
    </Step>
  )
}

export function CarouselPrevious(props: StepProps) {
  return <CarouselStep {...props} next={false} />
}

export function CarouselNext(props: StepProps) {
  return <CarouselStep {...props} next />
}
