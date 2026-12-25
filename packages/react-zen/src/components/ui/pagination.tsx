import * as SDK from "@ui-sdk/react/pagination"
import { cn } from "cn"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "lucide-react"
import type * as React from "react"
import { Button, buttonVariants } from "@/components/ui/button"

type NavProps = React.ComponentProps<"nav">

type PaginationProps = NavProps &
  (
    | { pageCount?: never; total?: never }
    | (SDK.PaginationOptions & { children?: never } & (
          | { pageCount: number }
          | { total: number; pageSize: number }
        ))
  )

function Pagination({
  className,
  "aria-label": label = "pagination",
  ...props
}: PaginationProps) {
  const styles = cn("mx-auto flex w-full justify-center", className)
  if (props.pageCount === undefined && props.total === undefined) {
    return (
      <nav
        role="navigation"
        aria-label={label}
        data-slot="pagination"
        className={styles}
        {...props}
      />
    )
  }

  const step = buttonVariants({
    variant: "ghost",
    className: "aria-disabled:opacity-50",
  })
  return (
    <SDK.Pagination aria-label={label} className={styles} {...props}>
      <SDK.PaginationList className="flex items-center gap-1">
        {({ items }) => (
          <>
            <SDK.PaginationItem>
              <SDK.PaginationPrevious
                className={cn(step, "pl-2!")}
                aria-label="Go to previous page"
              >
                <ChevronLeftIcon />
                <span className="hidden sm:block">Previous</span>
              </SDK.PaginationPrevious>
            </SDK.PaginationItem>
            {items.map((item) => (
              <SDK.PaginationItem key={item}>
                {typeof item === "number" ? (
                  <SDK.PaginationLink
                    page={item}
                    className={({ current }) =>
                      buttonVariants({
                        size: "icon",
                        variant: current ? "outline" : "ghost",
                      })
                    }
                  />
                ) : (
                  <PaginationEllipsis />
                )}
              </SDK.PaginationItem>
            ))}
            <SDK.PaginationItem>
              <SDK.PaginationNext
                className={cn(step, "pr-2!")}
                aria-label="Go to next page"
              >
                <span className="hidden sm:block">Next</span>
                <ChevronRightIcon />
              </SDK.PaginationNext>
            </SDK.PaginationItem>
          </>
        )}
      </SDK.PaginationList>
    </SDK.Pagination>
  )
}

function PaginationList({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex items-center gap-1", className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      variant={isActive ? "outline" : "ghost"}
      size={size}
      className={cn(className)}
      render={
        <a
          aria-current={isActive ? "page" : undefined}
          data-slot="pagination-link"
          data-active={isActive}
          {...props}
        />
      }
    />
  )
}

function PaginationPrevious({
  className,
  text = "Previous",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("pl-2!", className)}
      {...props}
    >
      <ChevronLeftIcon data-icon="inline-start" />
      <span className="hidden sm:block">{text}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  text = "Next",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("pr-2!", className)}
      {...props}
    >
      <span className="hidden sm:block">{text}</span>
      <ChevronRightIcon data-icon="inline-end" />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-9 items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MoreHorizontalIcon />
      <span className="sr-only">More pages</span>
    </span>
  )
}

export {
  Pagination,
  PaginationList,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}

/** @deprecated Use PaginationList instead. */
export const PaginationContent = PaginationList
