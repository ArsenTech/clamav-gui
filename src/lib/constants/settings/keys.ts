import { ScanOptionGroup, SettingsTab } from "@/lib/types/enums";
import { ADVANCED_SCAN_SETTINGS, SCAN_SETTINGS } from "./scan-options";
import { AdvancedScanKeys, ScanOptionKeys } from "@/lib/types/settings";
import { TFunction } from "i18next";

const scanOptions = Object.entries(SCAN_SETTINGS).filter(([_,option])=>option.group!==ScanOptionGroup.Advanced).map(([key])=>key as ScanOptionKeys)
const advancedScanOptions = Object.entries(ADVANCED_SCAN_SETTINGS).map(([key])=>key as AdvancedScanKeys)

export const GET_SETTINGS_KEYS = (t: TFunction<"settings">, updateTxt: TFunction<"update">, scanTxt: TFunction<"scan-settings">) => ({
     [SettingsTab.General]: [
          {key: "theme", name: t("general.appearance.theme.title")},
          {key: "color", name: t("general.appearance.color.title")},
          {key: "sidebar-state", name: t("general.ui.sidebar.title")},
          {key: "reduce-motion", name: t("general.ui.reduce-motion.title")},
          {key: "date-format", name: t("general.date-format.title")},
          {key: "scheduler-ui", name: t("general.ui.scheduler-ui.title")},
          {key: "language", name: t("general.ui.language.title")},
          {key: "badge", name: t("general.ui.badge.title")},
          {key: "notif-scan-start", name: t("general.notifs.scan-start.title")},
          {key: "notif-scan-finish", name: t("general.notifs.scan-finish.title")}
     ] as const,
     [SettingsTab.Scan]: [
          {key: "confirm-stop", name: t("scan.confirm-stop.title")},
          {key: "mac-os-exclusion", name: t("scan.mac-os-exclusion.title")},
          ...scanOptions.map(key=>({
               key,
               name: scanTxt(`labels.${key}`)
          })),
          {key: "exclusions", name: t("scan.exclusions.title")}
     ] as const,
     [SettingsTab.Advanced]: [
          {key: "dev-mode", name: t("advanced.dev-mode.title")},
          {key: "real-time-scan", name: t("advanced.real-time-scan.title")},
          {key: "behavior", name: t("advanced.behavior.title")},
          {key: "close-behavior", name: t("advanced.tray-startup.close-behavior.title")},
          {key: "clamav-path", name: t("advanced.clamav-path.title")},
          {key: "log-autoscroll", name: t("advanced.logs.auto-scroll.title")},
          {key: "log-max-lines", name: t("advanced.logs.max-lines.title")},
          ...advancedScanOptions.map(key=>({
               key,
               name: scanTxt(`labels.${key}`)
          })),
          {key: "monitored-paths", name: t("advanced.realtime-paths.title")},
          {key: "delete-settings", name: t("advanced.danger-zone.delete.title")},
          {key: "restore-settings", name: t("advanced.danger-zone.restore.title")}
     ] as const,
     [SettingsTab.Update]: [
          {key: "definitions", name: updateTxt("definitions.title")},
          {key: "gui", name: updateTxt("gui.title")},
          {key: "freshclam-settings", name: updateTxt("freshclam.title")},
          {key: "freshclam-path", name: updateTxt("freshclam.config-path.title")}
     ] as const,
})