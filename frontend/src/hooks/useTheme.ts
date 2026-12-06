import { useState } from "react";

export function useTheme() {
  const [dark, setDarkState] = useState(false);

  const setDark = (value: boolean) => {
    setDarkState(value);
    document.documentElement.classList.toggle("dark", value);
  };

  return { dark, setDark };
}
