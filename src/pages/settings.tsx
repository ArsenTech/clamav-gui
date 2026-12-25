import { AppLayout } from "@/components/layout";
import { lazy, Suspense, useMemo } from "react";
import SettingsLoader from "@/loaders/settings";
import { SettingsTab } from "@/lib/types/enums";
const SettingsContent = lazy(()=>import("@/contents/settings"))

export default function SettingsPage(){
     const settingsTab = useMemo(()=>(localStorage.getItem("settings-tab") as SettingsTab) || "general",[])
     return (
          <AppLayout className="flex gap-2.5 flex-col p-3">
               <Suspense fallback={<SettingsLoader currPage={settingsTab}/>}>
                    <SettingsContent/>
               </Suspense>
          </AppLayout>
     )
}