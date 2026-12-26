import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle, Cog } from "lucide-react";
import SettingsItem from "@/components/settings-item";
import { Input } from "@/components/ui/input";
import SettingsOption from "@/components/settings-item/settings-option";
import { useBackendSettings } from "@/hooks/use-settings";
import { useState, useEffect } from "react";
import { getErrorMessage } from "@/lib/helpers";
import { FreshclamStatus } from "@/lib/types/enums";
import { invoke } from "@tauri-apps/api/core";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { openPath } from "@tauri-apps/plugin-opener";

interface FreshclamSettingsProps{
     className?: string
}
export default function FreshclamSettings({className}: FreshclamSettingsProps){
     const { getSettingsByKey, setSettingsbyKey } = useBackendSettings();
     const [configPath, setConfigPath] = useState("");
     const [status, setStatus] = useState<FreshclamStatus | null>(null);
     const { t: backendTxt } = useTranslation("backend-errors");
     const {t} = useTranslation("update",{
          keyPrefix: "freshclam"
     })
     const refreshStatus = async () => {
          try {
               setStatus(await invoke<FreshclamStatus>("get_freshclam_status"));
          } catch (err) {
               setStatus(null);
               toast.error(getErrorMessage(err, backendTxt));
          }
     };
     useEffect(() => {
          getSettingsByKey("freshclamPath").then(path => setConfigPath(path ?? ""));
          void refreshStatus();
     }, []);
     const openFreshclamConfig = async () => {
          const path = configPath.trim();
          if (!path) {
               toast.error(t("errors.unspecified"));
               return;
          }
          try {
               await openPath(path);
          } catch (err) {
               toast.error(t("errors.open-failed"), {
                    description: err instanceof Error ? err.message : String(err)
               });
          }
     };
     return (
          <SettingsItem
               Icon={Cog}
               title={t("title")}
               className="space-y-4"
               id="freshclam-settings"
               containerClassName={className}
          >
               <div className="flex justify-between items-center gap-2">
                    <div className="flex items-center gap-2">
                         {status === "ready"
                              ? <CheckCircle className="text-emerald-600"/>
                              : <AlertCircle className="text-amber-500"/>}

                         <span className="text-lg font-semibold">
                              {status!==null ? t(`status.${status}`) : t("status.unknown")}
                         </span>
                    </div>
                    <Button onClick={openFreshclamConfig}>
                         <Cog/>
                         {t("configure-btn")}
                    </Button>
               </div>
               <SettingsOption
                    title={t("config-path.title")}
                    description={t("config-path.desc")}
                    id="freshclam-path"
               >
                    <Input
                         value={configPath}
                         onChange={e => setConfigPath(e.target.value)}
                         onBlur={async () => {
                              try {
                                   await setSettingsbyKey("freshclamPath", configPath.trim());
                                   await refreshStatus();
                              } catch (err) {
                                   toast.error(getErrorMessage(err, backendTxt));
                              }
                         }}
                         placeholder={t("config-path.placeholder")}
                         className="max-w-1/3"
                    />
               </SettingsOption>
          </SettingsItem>
     )
}