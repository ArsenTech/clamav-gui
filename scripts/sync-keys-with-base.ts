import fs from "node:fs";
import path from "node:path";
import readline from "node:readline"
import { stdin as input, stdout as output } from 'node:process';

type JSONObject = Record<string, any>;

const isObject = (v: unknown): v is JSONObject =>
     typeof v === "object" && v !== null && !Array.isArray(v);

function syncKeys(base: JSONObject, target: JSONObject): void {
     for (const [key, value] of Object.entries(base)) {
          if (!(key in target)) {
               target[key] = isObject(value) ? {} : "";
          }

          if (isObject(value) && isObject(target[key])) {
               syncKeys(value, target[key]);
          }
     }
}

function syncFile(basePath: string, targetPath: string) {
     const base = JSON.parse(fs.readFileSync(basePath, "utf-8"));
     const target = fs.existsSync(targetPath)
          ? JSON.parse(fs.readFileSync(targetPath, "utf-8"))
          : {};

     syncKeys(base, target);

     fs.mkdirSync(path.dirname(targetPath), { recursive: true });
     fs.writeFileSync(targetPath, JSON.stringify(target, null, 5));
     console.log(`✅ Synced: ${targetPath}`);
}

function syncLang(lang: string){
     if (!lang || lang === "en") {
          console.error("Specify a target language other than en.");
          process.exit(1);
     }
     const baseDir = path.join("public", "locales", "en");
     const targetDir = path.join("public", "locales", lang);
     for (const file of fs.readdirSync(baseDir)) {
          syncFile(
               path.join(baseDir, file),
               path.join(targetDir, file)
          );
     }
     // System tray translations
     syncFile(
          path.join("src-tauri", "assets", "i18n", "en.json"),
          path.join("src-tauri", "assets", "i18n", `${lang}.json`)
     );
}

const langCodes = process.argv.slice(2)

if(langCodes.length > 0) {
     for(const lang of langCodes){
          console.log(`\n🌍 Syncing ${lang}...`)
          syncLang(lang)
     }
} else {
     const rl = readline.createInterface({ input, output });
     rl.question("Enter a lang code (e.g. es, pl, hy, or ru): ",lang=>{
          syncLang(lang)
          rl.close();
     })
}