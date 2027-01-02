import { createContext, useContext, useMemo, useState } from 'react';
import { FESTIVAL_THEMES, FESTIVAL_THEME_LIST, detectFestivalTheme } from '../utils/festivalThemes';
import { useLocationContext } from './LocationContext';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const { location } = useLocationContext();
  // null means automatic date-based theme detection
  const [overrideThemeId, setOverrideThemeId] = useState(null);

  const autoTheme = useMemo(
    () => detectFestivalTheme(new Date(), location?.region || 'south'),
    [location?.region]
  );

  const activeTheme = useMemo(() => {
    if (overrideThemeId && FESTIVAL_THEMES[overrideThemeId]) {
      return FESTIVAL_THEMES[overrideThemeId];
    }
    return autoTheme;
  }, [overrideThemeId, autoTheme]);

  return (
    <ThemeContext.Provider
      value={{
        activeTheme,
        autoTheme,
        overrideThemeId,
        isAuto: !overrideThemeId,
        allThemes: FESTIVAL_THEME_LIST,
        setOverrideThemeId,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useFestivalTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useFestivalTheme must be used within ThemeProvider');
  return ctx;
}
