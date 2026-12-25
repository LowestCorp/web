"use client"

import { useCallback } from "react"
import { useMessages } from "@/components/site/locale"
import { dashMessages, SERVER_ERRORS } from "@/lib/i18n/areas/dashboard-core"

export function Msg({ k }: { k: keyof typeof dashMessages.en }) {
  return useMessages(dashMessages)(k)
}

export function useServerMessage() {
  const t = useMessages(dashMessages)
  return useCallback((message: string) => {
    const key = SERVER_ERRORS.get(message)
    return key ? t(key) : message
  }, [t])
}
