"use client";
import { LocalizedText } from "@/components/localized-text";


import * as React from "react"
import { Check, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu"
import { useLanguage, Language, languageNameMap } from "@/contexts/language-context"
import { languageCodes } from "@/lib/languages"

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()

  const languages = languageCodes

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button
        variant="ghost"
        size="icon"
        className="relative"
        title={`Current language: ${languageNameMap[language]}`}
      >
        <Globe className="h-[1.2rem] w-[1.2rem]" />
        <span className="absolute -bottom-1 -right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {language.toUpperCase()}
        </span>
        <span className="sr-only"><LocalizedText text={"Toggle language"} /></span>
      </Button></DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 max-h-[70vh] overflow-y-auto">
        <DropdownMenuLabel className="text-center text-sm font-semibold">
          {languageNameMap[language as Language]}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <div className="grid grid-cols-1 gap-1">
          {languages.map((lang) => (
            <DropdownMenuCheckboxItem
              key={lang}
              checked={language === lang}
              onCheckedChange={() => handleLanguageChange(lang)}
              className="cursor-pointer flex items-center justify-between"
            >
              <span className="flex-1">{languageNameMap[lang]}</span>
              {language === lang && (
                <Check className="h-4 w-4 ml-2 text-green-600" />
              )}
            </DropdownMenuCheckboxItem>
          ))}
        </div>

        <DropdownMenuSeparator />
        <div className="px-2 py-1.5 text-xs text-muted-foreground text-center">
          {languageNameMap[language]}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
