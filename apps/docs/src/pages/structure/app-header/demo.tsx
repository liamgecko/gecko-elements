import * as React from "react";
import geckoLogoUrl from "@/assets/gecko-logo-light.svg";
import {
  AppHeader,
  AppHeaderAccountSwitcher,
  AppHeaderActions,
  AppHeaderControls,
  AppHeaderLogo,
  AppHeaderUserMenu,
} from "@geckolabs/elements/components/app-header";

export function AppHeaderDemo() {
  const [callOnline, setCallOnline] = React.useState(true);
  const [conversationOnline, setConversationOnline] = React.useState(true);
  const [darkMode, setDarkMode] = React.useState(
    () =>
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"),
  );

  return (
    <AppHeader className="static">
      <AppHeaderLogo src={geckoLogoUrl} alt="Gecko" />
      <AppHeaderActions>
        <AppHeaderAccountSwitcher
          label="Gecko"
          accounts={[
            { id: "gecko", label: "Gecko" },
            { id: "sandbox", label: "Sandbox org" },
          ]}
        />
        <AppHeaderControls
          call={{
            pressed: callOnline,
            onPressedChange: setCallOnline,
          }}
          conversation={{
            pressed: conversationOnline,
            onPressedChange: setConversationOnline,
            menu: {
              statusLabel: `Status: ${conversationOnline ? "Available" : "Unavailable"}`,
              items: [],
            },
          }}
        />
        <AppHeaderUserMenu
          name="Liam Young"
          avatar={{ name: "Liam Young" }}
          unread
          items={[
            {
              id: "release-notes",
              label: "Release notes",
              href: "https://academy.geckoengage.com/en/articles/13832813-gecko-release-notes",
              target: "_blank",
              unread: true,
            },
            {
              id: "theme",
              label: `Switch to ${darkMode ? "light" : "dark"} mode`,
              onSelect: () => {
                const next = !darkMode;
                document.documentElement.classList.toggle("dark", next);
                setDarkMode(next);
              },
            },
            { id: "settings", label: "User settings", separatorBefore: true },
            { id: "security", label: "Security preferences" },
            { id: "accounts", label: "My accounts" },
            {
              id: "logout",
              label: "Logout",
              variant: "destructive",
              separatorBefore: true,
            },
          ]}
        />
      </AppHeaderActions>
    </AppHeader>
  );
}
