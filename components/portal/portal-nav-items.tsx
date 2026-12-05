"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiCloseLine, RiExternalLinkLine, RiLockLine, RiMenuLine } from "@remixicon/react";
import { cn } from "cn";
import type { TenantSlug } from "@/hooks/get-tenant";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import type { DropdownConfig, NavItem } from "@/components/portal/portal-nav";

interface PortalNavItemsProps {
  tenant: TenantSlug;
  navItems: NavItem[];
  dropdowns: DropdownConfig[];
  isAuthorized: boolean;
  registerHref: string;
}

const resolveHref = (tenant: TenantSlug, href: string): string => {
  if (href.startsWith("http://") || href.startsWith("https://")) {
    return href;
  }
  return `/${tenant}${href}`;
};

const isActiveDropdown = (pathname: string, dropdown: DropdownConfig): boolean => {
  return dropdown.items.some((item) => pathname.includes(item.href));
};

export const PortalNavItems = ({
  tenant,
  navItems,
  dropdowns,
  isAuthorized,
  registerHref,
}: PortalNavItemsProps) => {
  const pathname = usePathname();

  return (
    <>
      <div className="hidden md:block">
        <NavigationMenu>
          <NavigationMenuList>
            {navItems.map((item) => {
              const isActive = pathname.includes(item.href);
              return (
                <NavigationMenuItem key={item.href}>
                  <NavigationMenuLink asChild active={isActive}>
                    <Link
                      href={resolveHref(tenant, item.href)}
                      className={cn(isActive ? "bg-background" : "", "text-foreground")}
                    >
                      {item.label}
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              );
            })}

            {dropdowns.map((dropdown) => {
              const isActive = isActiveDropdown(pathname, dropdown);
              return (
                <NavigationMenuItem key={dropdown.label}>
                  <NavigationMenuTrigger
                    aria-disabled={!isAuthorized}
                    className={cn(
                      "gap-1 transition-all",
                      isAuthorized && isActive ? "bg-background shadow-sm" : "",
                      isAuthorized ? "text-foreground" : "text-muted-foreground",
                      !isAuthorized && "opacity-60",
                    )}
                  >
                    {!isAuthorized && <RiLockLine className="size-3.5" />}
                    {dropdown.label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    {isAuthorized ? (
                      <ul className="grid w-80 gap-1 p-2">
                        {dropdown.items.map((item) => (
                          <li key={item.href}>
                            <NavigationMenuLink asChild>
                              <Link
                                href={resolveHref(tenant, item.href)}
                                target={item.external ? "_blank" : undefined}
                                rel={item.external ? "noopener noreferrer" : undefined}
                                className="flex flex-col items-start gap-0.5"
                              >
                                <span className="flex w-full items-center justify-between gap-1 text-sm font-medium">
                                  {item.label}
                                  {item.external && (
                                    <RiExternalLinkLine className="text-muted-foreground" />
                                  )}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {item.description}
                                </span>
                              </Link>
                            </NavigationMenuLink>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="min-w-55 p-2">
                        {dropdown.items.map((item) => (
                          <div
                            key={item.href}
                            className="flex flex-col items-start gap-0.5 px-2 py-1.5 opacity-50"
                          >
                            <span className="text-sm font-medium">{item.label}</span>
                            <span className="text-xs text-muted-foreground">
                              {item.description}
                            </span>
                          </div>
                        ))}
                        <div className="flex items-center justify-between gap-2 border-t px-2 py-2">
                          <span className="text-xs text-muted-foreground">
                            Register to get access
                          </span>
                          <Link
                            href={`/${tenant}${registerHref}`}
                            className="text-xs font-medium underline"
                          >
                            Register
                          </Link>
                        </div>
                      </div>
                    )}
                  </NavigationMenuContent>
                </NavigationMenuItem>
              );
            })}
          </NavigationMenuList>
        </NavigationMenu>
      </div>

      <div className="md:hidden">
        <Drawer direction="left">
          <DrawerTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open navigation menu">
              <RiMenuLine aria-hidden="true" />
            </Button>
          </DrawerTrigger>
          <DrawerContent className="gap-5 p-4">
            <DrawerHeader className="flex-row items-center justify-between p-0 text-left">
              <DrawerTitle>Navigation</DrawerTitle>
              <DrawerClose asChild>
                <Button variant="ghost" size="icon" aria-label="Close navigation menu">
                  <RiCloseLine aria-hidden="true" />
                </Button>
              </DrawerClose>
            </DrawerHeader>
            <nav aria-label="Portal navigation" className="min-h-0 overflow-y-auto">
              <div className="space-y-5">
                {navItems.map((item) => {
                  const isActive = pathname.includes(item.href);
                  return (
                    <DrawerClose asChild key={item.href}>
                      <Link
                        href={resolveHref(tenant, item.href)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium",
                          isActive
                            ? "bg-accent text-accent-foreground"
                            : "text-foreground hover:bg-muted",
                        )}
                      >
                        {item.label}
                      </Link>
                    </DrawerClose>
                  );
                })}

                {dropdowns.map((dropdown) => {
                  const isActive = isActiveDropdown(pathname, dropdown);
                  return (
                    <section key={dropdown.label} className="space-y-2">
                      <h2
                        className={cn(
                          "flex items-center gap-2 px-3 text-xs font-semibold tracking-wide uppercase",
                          isAuthorized && isActive ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {!isAuthorized && <RiLockLine className="size-3.5" aria-hidden="true" />}
                        {dropdown.label}
                      </h2>
                      <ul className="space-y-1">
                        {dropdown.items.map((item) => (
                          <li key={item.href}>
                            {isAuthorized ? (
                              <DrawerClose asChild>
                                <Link
                                  href={resolveHref(tenant, item.href)}
                                  target={item.external ? "_blank" : undefined}
                                  rel={item.external ? "noopener noreferrer" : undefined}
                                  aria-current={pathname.includes(item.href) ? "page" : undefined}
                                  className={cn(
                                    "flex min-h-11 flex-col justify-center rounded-md px-3 py-2",
                                    pathname.includes(item.href)
                                      ? "bg-accent text-accent-foreground"
                                      : "text-foreground hover:bg-muted",
                                  )}
                                >
                                  <span className="flex items-center justify-between gap-2 text-sm font-medium">
                                    {item.label}
                                    {item.external && (
                                      <RiExternalLinkLine
                                        className="size-4 text-muted-foreground"
                                        aria-hidden="true"
                                      />
                                    )}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {item.description}
                                  </span>
                                </Link>
                              </DrawerClose>
                            ) : (
                              <div
                                aria-disabled="true"
                                className="flex min-h-11 flex-col justify-center rounded-md px-3 py-2 opacity-50"
                              >
                                <span className="text-sm font-medium">{item.label}</span>
                                <span className="text-xs text-muted-foreground">
                                  {item.description}
                                </span>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                      {!isAuthorized && (
                        <div className="flex items-center justify-between gap-2 border-t px-3 py-2">
                          <span className="text-xs text-muted-foreground">
                            Register to get access
                          </span>
                          <DrawerClose asChild>
                            <Link
                              href={`/${tenant}${registerHref}`}
                              className="text-xs font-medium underline"
                            >
                              Register
                            </Link>
                          </DrawerClose>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </nav>
          </DrawerContent>
        </Drawer>
      </div>
    </>
  );
};
