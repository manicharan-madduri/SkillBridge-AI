import type {Metadata} from "next"
import "@fontsource-variable/manrope/latin.css"
import "@fontsource-variable/space-grotesk/latin.css"
import "./global.css"
import "./home.css"
import "./studio.css"
export const metadata:Metadata={title:"SkillBridge AI — Career readiness lab",description:"Discover your skill gaps with adaptive coding questions. Compare three developer careers and build a practical learning roadmap with SkillBridge AI."}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
