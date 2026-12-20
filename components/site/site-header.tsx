"use client";

import Link from "next/link";
import { Menu } from "lucide-react";

import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { LandingButton } from "@/components/site/landing-button";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navLinks } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-[#FEF5EC]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[4.25rem] w-full max-w-[1120px] items-center justify-between gap-3 px-5 lg:px-6">
        <Link
          href="/"
          className="shrink-0 rounded-md focus-visible:ring-3 focus-visible:ring-[#C64F00]/40 focus-visible:outline-none"
        >
          <AbhiKiyaLogo size="header" />
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Page">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[14px] font-medium text-[#1E1916] hover:text-[#C64F00]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="hidden text-[14px] font-medium text-[#1E1916] hover:text-[#C64F00] lg:inline-flex"
          >
            Log in
          </Link>
          <LandingButton href="/register?role=seeker" className="hidden min-h-10 px-4 text-[14px] lg:inline-flex">
            Get started
          </LandingButton>
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-lg"
                  className="size-11 rounded-full border-[#E7D3C0] bg-white lg:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <Menu strokeWidth={2} />
            </SheetTrigger>
            <SheetContent side="right" className="bg-[#FEF5EC]">
              <SheetHeader>
                <SheetTitle className="pr-10 leading-none">
                  <AbhiKiyaLogo size="header" />
                </SheetTitle>
                <SheetDescription>Talk to someone who was just there.</SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4" aria-label="Mobile">
                {navLinks.map((link) => (
                  <SheetClose
                    key={link.href}
                    render={
                      <Link
                        href={link.href}
                        className="rounded-xl px-3 py-3 text-base font-medium text-[#1E1916]"
                      />
                    }
                  >
                    {link.label}
                  </SheetClose>
                ))}
              </nav>
              <SheetFooter>
                <SheetClose
                  render={
                    <Link
                      href="/login"
                      className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#C64F00] bg-white px-5 text-[15px] font-semibold text-[#C64F00]"
                    />
                  }
                >
                  Log in
                </SheetClose>
                <SheetClose
                  render={
                    <Link
                      href="/register?role=seeker"
                      className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#C64F00] px-5 text-[15px] font-semibold text-white"
                    />
                  }
                >
                  Get started
                </SheetClose>
                <SheetClose
                  render={
                    <Link
                      href="/register?role=guide"
                      className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#C64F00] bg-white px-5 text-[15px] font-semibold text-[#C64F00]"
                    />
                  }
                >
                  Become a guide
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
