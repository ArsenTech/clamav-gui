import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import React from "react";
import { cn } from "@/lib/utils";
import { DesignType } from "@/lib/types";
import { LucideIcon } from "lucide-react";

interface Props{
     Icon: LucideIcon
     title: string,
     children: React.ReactNode,
     className?: string,
     description?: string,
     button?: React.JSX.Element,
     type?: DesignType,
     id?: string,
     containerClassName?: string
}
export default function SettingsItem({children, Icon, title, className, description, button, type="default", id, containerClassName}: Props){
     const borderColor = cn(type==="default" ? "border-border" : "border-destructive")
     return (
          <Card className={cn(borderColor,containerClassName)} id={id}>
               <CardHeader>
                    <div className="flex items-between justify-center gap-2 w-full">
                         <div className="space-y-2 w-full">
                              <CardTitle className="flex items-center gap-2"><Icon className="size-5"/> {title}</CardTitle>
                              {!!description && (
                                   <CardDescription>{description}</CardDescription>
                              )}
                         </div>
                         {button}
                    </div>
               </CardHeader>
               <CardContent className={className}>
                    {children}
               </CardContent>
          </Card>
     )
}