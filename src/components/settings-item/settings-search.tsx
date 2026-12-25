import { Search } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import * as z from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ButtonGroup } from "../ui/button-group";
import { Button } from "../ui/button";
import { useTranslation } from "react-i18next";

const SearchSchema = z.object({
     query: z.string().trim().min(1).max(300)
})
type SearchValues = z.infer<typeof SearchSchema>

export default function SettingsSearch({
     onSearch
}: {
     onSearch: (query: string) => void
}){
     const {t} = useTranslation("settings",{
          keyPrefix: "search"
     })
     const form = useForm<SearchValues>({
          resolver: zodResolver(SearchSchema),
          values: {
               query: ""
          }
     })
     const onSubmit = (values: SearchValues) => {
          onSearch(values.query);
          form.reset()
     };
     return (
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full">
               <ButtonGroup className="w-full">
                    <Controller
                         control={form.control}
                         name="query"
                         render={({field, fieldState})=>(
                              <InputGroup
                                   aria-invalid={fieldState.invalid}
                              > 
                                   <InputGroupInput
                                        {...field}
                                        aria-invalid={fieldState.invalid}
                                        placeholder={t("placeholder")}
                                   />
                                   <InputGroupAddon>
                                        <Search/>
                                   </InputGroupAddon>
                              </InputGroup>
                         )}
                    />
                    <Button type="submit" size="icon" title={t("title")} aria-label={t("title")}>
                         <Search/>
                    </Button>
               </ButtonGroup>
          </form>
     )
}