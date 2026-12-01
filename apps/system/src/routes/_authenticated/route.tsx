import { convexQuery } from "@convex-dev/react-query";
import { api } from "@dg/backend/api";
import { Separator } from "@dg/ui-coss/components/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@dg/ui-coss/components/sidebar";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { MainBreadcrumbs } from "@/components/breadcrumbs";
import { Container } from "@/components/layouts/container";
import { PrinterModeHandler } from "@/components/printer-mode-handler";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";

export const Route = createFileRoute("/_authenticated")({
  component: RouteComponent,
  beforeLoad: async ({ context, location }) => {
    if (!context.isAuthenticated) {
      throw redirect({ to: "/login", search: { redirectUrl: location.pathname } });
    }
    const user = await context.queryClient.ensureQueryData(
      convexQuery(api.auth.getCurrentUser, {}),
    );

    //
    // `context.queryClient` is also available in our loaders
    // https://tanstack.com/start/latest/docs/framework/react/examples/start-basic-react-query
    // https://tanstack.com/router/latest/docs/framework/react/guide/external-data-loading
    return { user };
  },
  loader: ({ context }) => {
    return { user: context.user };
  },
});

export function AnimatedLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="font-mono text-2xl text-foreground">
        Loading
        <span className="inline-flex">
          <span className="animate-dot-appear delay-0">.</span>
          <span className="animate-dot-appear delay-500">.</span>
          <span className="animate-dot-appear delay-1000">.</span>
        </span>
      </div>
    </div>
  );
}

function RouteComponent() {
  return (
    // Desktop sidebar is always open; mobile still opens it as a sheet.
    <SidebarProvider open onOpenChange={() => {}}>
      <AppSidebar />
      <SidebarInset>
        <PrinterModeHandler />

        <div className="w-full bg-card">
          <Container className="flex h-16 items-center justify-center">
            <header className="mx-auto flex w-full shrink-0 items-center justify-between">
              <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1 size-9 md:hidden" />
                <Separator orientation="vertical" className="mr-2 md:hidden" />
                <MainBreadcrumbs />
              </div>
              <div>
                <ThemeToggle />
              </div>
            </header>
          </Container>
        </div>

        <Separator />
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
}
