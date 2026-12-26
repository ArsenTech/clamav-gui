import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import SettingsItem from "@/components/settings-item";
import { ButtonGroup } from "@/components/ui/button-group";
import { Progress } from "@/components/ui/progress";
import {useGuiUpdater} from "@/hooks/use-gui-updater";
import { useTranslation } from "react-i18next";
import FreshclamSettings from "./freshclam";
import DefinitionsUpdater from "./definitions";
import { RotateCcw, RotateCw, ScrollText } from "lucide-react";

export default function UpdateSettings(){
     const {t} = useTranslation("update");
     const {status, currProgress, relaunchApp, updateGUI, isChecking, isUpdating, openReleaseNotes, checkForUpdates} = useGuiUpdater()
     return (
          <div className="px-1 py-2 space-y-3">
               <SettingsItem
                    Icon={RotateCcw}
                    title={t("gui.title")}
                    className="flex justify-center items-center gap-2 flex-col"
                    id="gui"
               >
                    <h2 className={cn(
                         "text-xl md:text-2xl lg:text-3xl font-semibold",
                         (status==="failed-check" || status==="failed-update") && "text-destructive",
                         (status==="checking" || status==="updating") && "text-muted-foreground"
                    )}>{t(`gui.${status}.main`)}</h2>
                    <p className="text-muted-foreground">{t(`gui.${status}.secondary`)}</p>
                    {(status==="needs-update" || status==="updating") && (
                         <div className="flex items-center justify-center w-full max-w-md gap-3">
                              {!isNaN(currProgress) && (
                                   <span className="font-medium">{currProgress.toFixed(0)}%</span>
                              )}
                              <Progress value={currProgress}/>
                         </div>
                    )}
                    {status==="completed" ? (
                         <Button onClick={relaunchApp}>
                              <RotateCcw/>
                              {t("gui.buttons.relaunch")}
                         </Button>
                    ) : (status==="needs-update" || status==="updating") ? (
                         <ButtonGroup>
                              <Button disabled={isUpdating} onClick={updateGUI}>
                                   <RotateCw className={cn(isUpdating && "animate-spin")}/>
                                   {isUpdating ? t("gui.buttons.update.pending") : t("gui.buttons.update.original")}
                              </Button>
                              <Button variant="secondary" size="icon" title={t("gui.buttons.changelog")} onClick={openReleaseNotes}>
                                   <ScrollText/>
                              </Button>
                         </ButtonGroup>   
                    ) : (
                         <Button onClick={checkForUpdates} disabled={isChecking}>
                              <RotateCw className={cn(isChecking && "animate-spin")}/>
                              {isChecking ? t("gui.buttons.check.pending") : t("gui.buttons.check.original")}
                         </Button>
                    )}
               </SettingsItem>
               <DefinitionsUpdater/>
               <FreshclamSettings/>
          </div>
     )
}