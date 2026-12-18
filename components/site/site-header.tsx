"use client";

import Link from "next/link";
import { ArrowRight, Menu } from "lucide-react";

import { AbhiKiyaLogo } from "@/components/brand/abhi-kiya-logo";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
        <Link href="/" className="shrink-0 rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
          <AbhiKiyaLogo size="nav" />
        </Link>
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Page">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm font-medium text-foreground/80 hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "hidden md:inline-flex")}>
            Log in
          </Link>
          <Link href="/register" className={cn(buttonVariants({ variant: "ink", size: "lg" }), "hidden md:inline-flex")}>
            Register
            <ArrowRight data-icon="inline-end" className="text-primary" />
          </Link>
          <Sheet>
            <SheetTrigger
              render={<Button variant="outline" size="icon-lg" className="lg:hidden" aria-label="Open menu" />}
            >
              <Menu strokeWidth={2} />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle className="pr-10 leading-none">
                  <AbhiKiyaLogo size="nav" />
                </SheetTitle>
                <SheetDescription>Walk in ready.</SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4" aria-label="Mobile">
                {navLinks.map((link) => (
                  <SheetClose
                    key={link.href}
                    render={<Link href={link.href} className="rounded-lg px-3 py-3 text-base font-medium" />}
                  >
                    {link.label}
                  </SheetClose>
                ))}
              </nav>
              <SheetFooter>
                <SheetClose render={<Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "xl" }))} />}>
                  Log in
                </SheetClose>
                <SheetClose render={<Link href="/register?role=seeker" className={cn(buttonVariants({ variant: "ink", size: "xl" }))} />}>
                  Register as a Seeker
                </SheetClose>
                <SheetClose render={<Link href="/register?role=guide" className={cn(buttonVariants({ variant: "outline", size: "xl" }))} />}>
                  Earn as a Guide
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
