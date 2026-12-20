import { permanentRedirect } from "next/navigation"

// La lista de servidores ahora vive en /dashboard.
export default function Servers() {
  permanentRedirect("/dashboard")
}
