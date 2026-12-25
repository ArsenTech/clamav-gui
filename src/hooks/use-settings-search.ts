import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { SettingsTab } from "@/lib/types/enums";
import { GET_SETTINGS_KEYS } from "@/lib/constants/settings/keys";
import { useSettings } from "@/context/settings";
import { ScanProfile } from "@/lib/types/enums";
import { FILE_SCAN_WHITELIST } from "@/lib/constants/settings";
import { SCAN_SETTINGS, ADVANCED_SCAN_SETTINGS } from "@/lib/constants/settings/scan-options";

interface UseSettingsSearchOptions{
     changeTab: (tab: SettingsTab) => void,
     tab: string
}
export default function useSettingsSearch({changeTab, tab}: UseSettingsSearchOptions){
     const { settings, setSettings } = useSettings();
     const {t} = useTranslation("settings");
     const {t: updateTxt} = useTranslation("update")
     const {t: scanTxt} = useTranslation("scan-settings")
     const [target, setTarget] = useState<string | null>(null);
     const scrollRef = useRef<HTMLDivElement>(null);
     const handleSearch = (query: string) => {
          const q = query.trim().toLowerCase();
          if (!q) return;
          for (const [page, items] of Object.entries(GET_SETTINGS_KEYS(t,updateTxt,scanTxt))) {
               const match = items.find(item =>item.name.toLowerCase().includes(q));
               if (!match) continue;
               if (
                    settings.currScanProfile === ScanProfile.File &&
                    (match.key in SCAN_SETTINGS || match.key in ADVANCED_SCAN_SETTINGS) &&
                    !FILE_SCAN_WHITELIST.some(key => key === match.key)
               ) {
                    setSettings({ currScanProfile: ScanProfile.Main });
               }
               changeTab(page as SettingsTab);
               setTarget(match.key);
               break;
          }
     };
     useEffect(() => {
          if (!target || !scrollRef.current) return;
          const scroll = () => {
          const element = document.getElementById(target);
               if (!element) return;
               element.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
               });
               observer.disconnect();
               setTarget(null);
          };
          const observer = new MutationObserver(scroll);
          observer.observe(scrollRef.current, {
               childList: true,
               subtree: true
          });
          scroll();
          return () => observer.disconnect();
     }, [tab, target]);
     return {
          handleSearch,
          scrollRef,
     }
}