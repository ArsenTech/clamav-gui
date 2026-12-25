import { BadgeVisibility, ScanProfile, ScanType, SidebarCollapsible } from "./enums";
import { COLORS } from "../constants/colors";
import { ADVANCED_SCAN_SETTINGS, SCAN_SETTINGS } from "../constants/settings/scan-options";
import { DateFormatType, BehaviorMode } from "./enums";
import { THEMES } from "../constants/settings";
import { LucideIcon } from "lucide-react";
import { SchedulerType } from "./schemas";

export type CloseButtonBehavior = "exit" | "minimize-to-tray";
export type DateFormat = "dd/MM/yyyy HH:mm:ss" | "MM/dd/yyyy HH:mm:ss" | "yyyy-MM-dd HH:mm:ss"
export type Theme = typeof THEMES[number];

export type AllScanOptionKeys = keyof typeof SCAN_SETTINGS;
export type AdvancedScanKeys = keyof typeof ADVANCED_SCAN_SETTINGS
export type ScanOptionKeys = Exclude<AllScanOptionKeys,AdvancedScanKeys>
export type ScanProfileValues = {
     [K in AllScanOptionKeys]?: string | number | boolean;
};
export interface ISchedulerFormValues{
     interval: SchedulerType["interval"] | null,
     scanType: ScanType | null
}
export type ResolvedTheme = Exclude<Theme, "system">;
export type Color = keyof typeof COLORS;
export interface IThemeSettings{
     theme: {
          Icon: LucideIcon,
          theme: Theme
     }[],
     color: {
          name: Color,
          className: string,
          hoverClass: string
     }[]
}
export interface IDateFormatSettings{
     type: DateFormatType
     format: DateFormat
}
export interface ISettings{
     theme: Theme,
     color: Color,
     dateFormat: DateFormat,
     developerMode: boolean,
     confirmStopScan: boolean,
     autoScrollText: boolean,
     maxLogLines: number,
     currScanProfile: ScanProfile,
     realTime: boolean,
     enableSchedulerUI: boolean,
     notifOnScanStart: boolean,
     notifOnScanFinish: boolean,
     notifPermitted: boolean,
     behavior: BehaviorMode,
     badgeVisibility: BadgeVisibility,
     sidebarCollapsible: SidebarCollapsible,
     reduceMotion: boolean
}
export type ScanProfilesType = Record<ScanProfile,ScanProfileValues>
export interface IBackendSettings{
     scanProfiles: ScanProfilesType
     exclusions: string[],
     monitoringPaths: string[],
     includeMacSystemExclusions: boolean,
     closeButtonBehavior: CloseButtonBehavior,
     clamAvPath: string,
     freshclamPath: string
}
export interface ISettingsMetadata{
     schemaVersion: 1
     name: string,
     version: string,
     identifier: string,
     frontend: ISettings,
     backend: IBackendSettings
}