"use client"

import { useCallback } from "react"
import { useMessages } from "@/components/site/locale"
import { dashMessages, SERVER_ERRORS } from "@/lib/i18n/areas/dashcore"

/** A translated string usable from server components. */
export function Msg({ k }: { k: keyof typeof dashMessages.en }) {
  return useMessages(dashMessages)(k)
}

/** Translates a message sent by the server; unknown ones (e.g. from the bot) are shown as they are. */
export function useServerMessage() {
  const t = useMessages(dashMessages)
  return useCallback((message: string) => {
    const key = SERVER_ERRORS.get(message)
    return key ? t(key) : message
  }, [t])
}
