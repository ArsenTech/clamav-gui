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

export default function FreshclamSettings(){
     const { getSettingsByKey, setSettingsbyKey } = useBackendSettings();
     const [configPath, setConfigPath] = useState("");
     const [status, setStatus] = useState<FreshclamStatus | null>(null);
     const { t: backendTxt } = useTranslation("backend-errors");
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
     // TODO: Test the freshclam path, freshclam status, and then implement the configure freshclam part. Then translate the entries and add them into settings/keys.ts
     return (
          <SettingsItem
               Icon={Cog}
               title="Freshclam Settings"
               className="space-y-4"
               id="freshclam-settings"
          >
               <div className="flex justify-between items-center gap-2">
                    <div className="flex items-center gap-2">
                         {status === "ready"
                              ? <CheckCircle className="text-emerald-600"/>
                              : <AlertCircle className="text-amber-500"/>}

                         <span className="text-lg font-semibold">
                              {status ?? "Unknown"}
                         </span>
                    </div>
                    <Button>
                         <Cog/>
                         Configure Freshclam
                    </Button>
               </div>
               <SettingsOption
                    title="Configuration file"
                    description="The definition updater config file"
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
                         placeholder="Automatic detection"
                         className="max-w-1/3"
                    />
               </SettingsOption>
          </SettingsItem>
     )
}