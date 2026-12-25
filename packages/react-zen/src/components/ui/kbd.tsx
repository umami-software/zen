import { cn } from "cn"

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return <kbd data-slot="kbd" className={cn("zen-kbd", className)} {...props} />
}

function KbdGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("zen-kbd-group", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
