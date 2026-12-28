export type SiteTheme = "system" | "light" | "dark";
type ResolvedTheme = Exclude<SiteTheme, "system">;

export const siteThemeStorageKey = "pole-site-theme";

export const getNextSiteTheme = (
  mode: SiteTheme,
  system: ResolvedTheme,
): SiteTheme => {
  if (mode === "system") return system === "dark" ? "light" : "dark";
  return mode === system ? "system" : system;
};
