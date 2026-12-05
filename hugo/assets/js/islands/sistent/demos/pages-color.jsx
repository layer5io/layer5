// Live demo on /projects/sistent/identity/color/ (Color Anatomy cards with copy buttons), copied verbatim from
// src/sections/Projects/Sistent/identity/color/index.js (master 9073392136). The swatch list is the `colors`
// array of that file; the page also renders it as the static no-JS fallback from data/sistent/pages/color.yaml.
// Change: the cards, their state and the Snackbar are one component (live: the page component). As on live there is
// no SistentThemeProvider around them, so they use the default MUI theme (theme.palette.icon is undefined).
import React, { useState } from "react";
import { useTheme, Tooltip, Snackbar, IconButton, styled, NoSsr } from "@sistent/sistent";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

const ColorCards = styled("div")(() => ({
  display: "flex",
  flexWrap: "wrap",
  gap: "2rem",
  margin: "2rem 0",
  justifyContent: "center",
}));

const ColorCard = styled("div")(() => ({
  width: "300px",
  borderRadius: "8px",
  boxShadow: "0px 5px 10px 1px rgba(0, 179, 159, 0.5)",
  cursor: "pointer",
  userSelect: "none",
}));

const Swatch = styled("div")(({ color }) => ({
  height: "100px",
  borderRadius: "8px 8px 0 0",
  backgroundColor: color,
}));

const ColorInfo = styled("div")(() => ({
  padding: "1rem",
  textAlign: "center",
}));

const CodeRow = styled("div")(() => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.5rem",
  fontFamily: "monospace",
  fontSize: "0.85rem",
  userSelect: "text",
  padding: "6px 10px",
}));

const colors = [
  {
    name: "Keppel Green",
    color: "#00B39F",
    hex: "#00B39F",
    rgb: "rgb(0, 179, 159)",
    token: "theme.palette.background.brand.default",
  },
  {
    name: "Caribbean Green",
    color: "#00D3A9",
    hex: "#00D3A9",
    rgb: "rgb(0, 211, 169)",
    token: "theme.palette.background.graphics.default",
  },
  {
    name: "Saffron Yellow",
    color: "#EBC017",
    hex: "#EBC017",
    rgb: "rgb(235, 192, 23)",
    token: "theme.palette.background.cta.default",
  },
  {
    name: "Charcoal",
    color: "#3C494F",
    hex: "#3C494F",
    rgb: "rgb(60, 73, 79)",
    token: "theme.palette.background.default",
  },
  {
    name: "Accent Grey",
    color: "#647881",
    hex: "#647881",
    rgb: "rgb(100, 120, 129)",
    token: "theme.palette.background.secondary",
  },
];

export const PagesColorAnatomy = () => {
  const theme = useTheme();
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState("");

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setSnackbarMsg(`Copied ${text} to clipboard!`);
      setSnackbarOpen(true);
    });
  };

  return (
    <>
      <NoSsr>
        <ColorCards>
          {colors.map(({ name, color, hex, token, rgb }, idx) => (
            <ColorCard key={idx}>
              <Swatch color={color} />
              <ColorInfo>
                <h4>{name}</h4>
                <CodeRow>
                  <span>HEX: {hex}</span>
                  <Tooltip title="Copy HEX">
                    <IconButton
                      onClick={() => handleCopy(hex)}
                      aria-label={`Copy HEX color code of ${name}`}
                      sx={{
                        color: theme.palette.icon?.default,
                        "&:hover": {
                          color: theme.palette.icon?.brand,
                        },
                      }}
                    >
                      <ContentCopyIcon />
                    </IconButton>
                  </Tooltip>
                </CodeRow>
                <CodeRow>
                  <span>Sistent Token</span>
                  <Tooltip title={`Copy Token: ${token}`}>
                    <IconButton
                      onClick={() => handleCopy(token)}
                      aria-label={`Copy Sistent token of ${name}`}
                      sx={{
                        color: theme.palette.icon?.default,
                        "&:hover": {
                          color: theme.palette.icon?.brand,
                        },
                      }}
                    >
                      <ContentCopyIcon />
                    </IconButton>
                  </Tooltip>
                </CodeRow>
                <CodeRow>
                  <span>RGB</span>
                  <Tooltip title={`Copy RBG: ${rgb}`}>
                    <IconButton
                      onClick={() => handleCopy(rgb)}
                      aria-label={`Copy RGB of ${name}`}
                      sx={{
                        color: theme.palette.icon?.default,
                        "&:hover": {
                          color: theme.palette.icon?.brand,
                        },
                      }}
                    >
                      <ContentCopyIcon />
                    </IconButton>
                  </Tooltip>
                </CodeRow>
              </ColorInfo>
            </ColorCard>
          ))}
        </ColorCards>
      </NoSsr>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={1500}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMsg}
      />
    </>
  );
};

