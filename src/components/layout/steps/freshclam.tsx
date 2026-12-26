import DefinitionsUpdater from "@/contents/settings/update/definitions";
import FreshclamSettings from "@/contents/settings/update/freshclam";
import { useTranslation } from "react-i18next";

export default function ConfigureFreshclam(){
     const {t} = useTranslation("no-clamav-page", {
          keyPrefix: "configure-freshclam"
     });
     return (
          <div className="space-y-3 text-left self-start px-2 w-full">
               <p className="text-muted-foreground">{t("info")}</p>
               <DefinitionsUpdater/>
               <FreshclamSettings/>
          </div>
     )
}