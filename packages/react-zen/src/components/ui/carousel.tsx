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
      {...props}
      controller={api}
      className={cn("zen-carousel", className)}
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
    <SDK.CarouselViewport className="zen-carousel-viewport">
      <SDK.CarouselContent
        className={cn("zen-carousel-content", className)}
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
      className={cn("zen-carousel-item", className)}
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
        "zen-carousel-step",
        orientation === "horizontal"
          ? [
              "zen-carousel-step--horizontal",
              next ? "zen-carousel-step--right" : "zen-carousel-step--left",
            ]
          : [
              "zen-carousel-step--vertical",
              next ? "zen-carousel-step--bottom" : "zen-carousel-step--top",
            ],
        className
      )}
    >
      {children ?? (
        <>
          <Icon />
          <span className="zen-visually-hidden">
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
