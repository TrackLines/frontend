"use client"

import { useLingui } from "@lingui/react/macro"
import { cn } from "@/lib/utils"
import { Loader2Icon } from "lucide-react"

// aria-label: what's loading; "Loading" in the reader's language when not given (TL-921)
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  const { t } = useLingui()
  return (
    <Loader2Icon data-slot="spinner" role="status" aria-label={t`Loading`} className={cn("size-4 animate-spin", className)} {...props} />
  )
}

export { Spinner }
