import { Button } from "@/components/ui/button";
import { INITIAL_DEF_UPDATE_STATE } from "@/lib/constants/states";
import { IDefsUpdaterState } from "@/lib/types/states";
import { cn } from "@/lib/utils";
import { listen, UnlistenFn } from "@tauri-apps/api/event";
import { AlertCircle, BugOff, CheckCircle, RotateCcw, RotateCw, ScrollText } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Spinner } from "@/components/ui/spinner";
import { invoke } from "@tauri-apps/api/core";
import { getErrorMessage } from "@/lib/helpers";
import { toast } from "sonner";
import SettingsItem from "@/components/settings-item";
import { ButtonGroup } from "@/components/ui/button-group";
import { Progress } from "@/components/ui/progress";
import {useGuiUpdater} from "@/hooks/use-gui-updater";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/i18n/locale";
import { IClamAvVersion } from "@/lib/types";
import { getClamAvVersion } from "@/data/app";
import FreshclamSettings from "./freshclam";

export default function UpdateSettings(){
     const [updateState, setUpdateState] = useState<IDefsUpdaterState>(INITIAL_DEF_UPDATE_STATE);
     const [clamAvVersion, setClamavVersion] = useState<IClamAvVersion|null>(()=>JSON.parse(localStorage.getItem("clamav-version") as string) || null);
     const [isCheckingDefs, setIsCheckingDefs] = useState(true);
     const {t} = useTranslation("update");
     const {t: backendTxt} = useTranslation("backend-errors");
     const {dateFns} = useLocale();
     const setState = useCallback((overrides: Partial<IDefsUpdaterState>) => setUpdateState(prev=>({ ...prev, ...overrides })),[])
     const handleUpdateDefs = useCallback(async()=>{
          if (updateState.isUpdatingDefs) return;
          await invoke("update_definitions")
     },[updateState.isUpdatingDefs])
     const updateVersions = (parsed: Awaited<ReturnType<typeof getClamAvVersion>>) => {
          if(!parsed) return;
          const version: IClamAvVersion = {
               engine: parsed.engine,
               dbVersion: parsed.dbVersion
          }
          localStorage.setItem("clamav-version", JSON.stringify(version));
          setClamavVersion(version);
     }
     useEffect(()=>{
          (async()=>{
               try{
                    const clamAvVersion = await getClamAvVersion();
                    if (!clamAvVersion) {
                         setState({ isRequired: true });
                         return;
                    }
                    const stored = localStorage.getItem("last-updated");
                    setState({
                         lastUpdated: stored
                              ? new Date(stored)
                              : clamAvVersion.dbDate ?? null,
                         isRequired: clamAvVersion.isOutdated,
                    });
                    updateVersions(clamAvVersion);
               } catch {
                    setState({
                         isRequired: true,
                    });
               } finally {
                    setIsCheckingDefs(false);
               }
          })()
     },[])
     const {t: messageTxt} = useTranslation("messages")
     useEffect(()=>{
          const unsubs: Promise<UnlistenFn>[] = [
               listen("freshclam:start",() => setState({
                    isUpdatingDefs: true
               })),
               listen("freshclam:error",()=>
                    setUpdateState(prev=>({
                         ...prev,
                         isRequired: true,
                         isUpdatingDefs: false
                    }))
               ),
               listen<number>("freshclam:done",async(e)=>{
                    try{
                         const now = new Date();
                         localStorage.setItem("last-updated", now.toISOString());
                         setState({
                              isRequired: false,
                              lastUpdated: now,
                              exitMsg: e.payload,
                              isUpdatingDefs: false,
                         });
                         updateVersions(await getClamAvVersion());
                    } catch (err) {
                         toast.error(messageTxt("def-update-error"),{
                              description: getErrorMessage(err, backendTxt)
                         })
                    }
               })
          ];
          return () => {
               Promise.all(unsubs).then(fns=>fns.forEach(fn=>fn()));
          }
     },[])
     const {isRequired, exitMsg, lastUpdated, isUpdatingDefs} = updateState
     const Icon = (isUpdatingDefs || isCheckingDefs) ? Spinner : !isRequired ? CheckCircle : AlertCircle;
     const {status, currProgress, relaunchApp, updateGUI, isChecking, isUpdating, openReleaseNotes, checkForUpdates} = useGuiUpdater()
     const exitCodes = t("definitions.exit-codes",{returnObjects: true});
     const definitionsText = useMemo(()=>isUpdatingDefs ? "updating" : isCheckingDefs ? "checking" : isRequired ? "outdated" : "updated",[isUpdatingDefs,isCheckingDefs,isRequired])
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
               <SettingsItem
                    Icon={BugOff}
                    title={t("definitions.title")}
                    className="flex flex-col items-center gap-4"
                    id="definitions"
               >
                    <div className="flex justify-center items-center gap-4">
                         <Icon className={cn("size-12",isRequired ? "text-destructive" : "text-emerald-600", (isUpdatingDefs || isCheckingDefs) && "text-muted-foreground")}/>
                         <div className="text-center sm:text-left space-y-0.5">
                              <h2 className={cn(
                                   "text-xl md:text-2xl lg:text-3xl xl:text-[32px] font-semibold",
                                   isRequired && !isUpdatingDefs ? "text-red-900 dark:text-red-300" :
                                   (isUpdatingDefs || isCheckingDefs) ? "text-muted-foreground" :
                                   "text-emerald-900 dark:text-emerald-300")}
                              >{t(`definitions.status.${definitionsText}`)}</h2>
                              {lastUpdated && (
                                   <p className="text-sm text-muted-foreground">
                                        {t("definitions.last-updated",{
                                             date: formatDistanceToNow(lastUpdated,{
                                                  includeSeconds: true,
                                                  addSuffix: true,
                                                  locale: dateFns
                                             })
                                        })}
                                   </p>
                              )}
                         </div>
                    </div>
                    <Button disabled={isUpdatingDefs} onClick={handleUpdateDefs}>
                         <RotateCw className={cn(isUpdatingDefs && "animate-spin")}/>
                         {isUpdatingDefs ? t("definitions.update.pending") : t("definitions.update.original")}
                    </Button>
                    {clamAvVersion && (
                         <p className="text-sm text-muted-foreground" title={t("definitions.version")}>{t("definitions.clamav-version",{
                              engine: clamAvVersion.engine,
                              dbVersion: clamAvVersion.dbVersion
                         })}</p>
                    )}
                    {exitMsg!==null && (
                         <p className="text-sm text-muted-foreground">{exitCodes[exitMsg]}</p>
                    )}
               </SettingsItem>
               <FreshclamSettings/>
          </div>
     )
}