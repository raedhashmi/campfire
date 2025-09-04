import { Theme, ThemePanel } from "@radix-ui/themes";
import type { Metadata } from "next";
import "@radix-ui/themes/styles.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Campfire",
  description: "Campfire is a platform for creating and sharing stories",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Theme appearance="dark" accentColor="orange" grayColor="sand" radius="large">
          {children}
        </Theme>
      </body>
    </html>
  );
}
