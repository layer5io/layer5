// Live demos on /projects/sistent/getting-started/tokens/, copied verbatim from
// src/sections/Projects/Sistent/getting-started/tokens/index.js (master 9073392136).
// Only the imports differ: useStyledDarkMode comes from the island runtime.
import React from "react";
import { SistentThemeProvider, Box, Typography, Card, Alert } from "@sistent/sistent";
import { useStyledDarkMode } from "../runtime.jsx";

export const PagesTokensAlert = () => {
  const { isDark } = useStyledDarkMode();
  return (
    <SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
      <Alert severity="info" sx={{ my: 2 }}>
        <strong>Why tokens matter:</strong> They ensure visual
        consistency across Layer5 projects, enable automatic theming
        (light/dark mode), and make maintenance significantly easier.
      </Alert>
    </SistentThemeProvider>
  );
};

export const PagesTokensColors = () => {
  const { isDark } = useStyledDarkMode();
  return (
    <SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
      <Box
        display="grid"
        gridTemplateColumns="repeat(auto-fit, minmax(120px, 1fr))"
        gap={1}
        mb={2}
      >
        <Box
          sx={{
            bgcolor: "primary.main",
            color: "primary.contrastText",
            p: 1,
            textAlign: "center",
            fontSize: "12px",
            fontWeight: "bold",
          }}
        >
          Primary
        </Box>
        <Box
          sx={{
            bgcolor: "secondary.main",
            color: "secondary.contrastText",
            p: 1,
            textAlign: "center",
            fontSize: "12px",
            fontWeight: "bold",
          }}
        >
          Secondary
        </Box>
        <Box
          sx={{
            bgcolor: "error.main",
            color: "error.contrastText",
            p: 1,
            textAlign: "center",
            fontSize: "12px",
            fontWeight: "bold",
          }}
        >
          Error
        </Box>
        <Box
          sx={{
            bgcolor: "success.main",
            color: "success.contrastText",
            p: 1,
            textAlign: "center",
            fontSize: "12px",
            fontWeight: "bold",
          }}
        >
          Success
        </Box>
      </Box>
    </SistentThemeProvider>
  );
};

export const PagesTokensTypography = () => {
  const { isDark } = useStyledDarkMode();
  return (
    <SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
      <Box>
        <Typography
          variant="h1"
          gutterBottom
          sx={(theme) => ({
            [theme.breakpoints.down("sm")]: {
              fontSize: "clamp(1.75rem, 8vw, 3rem)",
              overflowWrap: "anywhere",
            },
          })}
        >
          Heading 1
        </Typography>
        <Typography
          variant="h3"
          gutterBottom
          sx={(theme) => ({
            [theme.breakpoints.down("sm")]: {
              fontSize: "clamp(1.25rem, 6.5vw, 2rem)",
            },
          })}
        >
          Heading 3
        </Typography>
        <Typography
          variant="h6"
          gutterBottom
          sx={(theme) => ({
            [theme.breakpoints.down("sm")]: {
              fontSize: "clamp(1rem, 5vw, 1.25rem)",
            },
          })}
        >
          Heading 6
        </Typography>
        <Typography variant="body1" gutterBottom>
          Body text primary
        </Typography>
        <Typography variant="body2">
          Body text secondary
        </Typography>
      </Box>
    </SistentThemeProvider>
  );
};

export const PagesTokensSpacing = () => {
  const { isDark } = useStyledDarkMode();
  return (
    <SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
      <Box>
        {[1, 2, 3, 4, 6, 8].map((multiplier) => (
          <Box
            key={multiplier}
            display="flex"
            alignItems="center"
            gap={2}
            mb={1}
          >
            <Typography
              variant="body2"
              sx={{ minWidth: 80, fontFamily: "monospace" }}
            >
              spacing({multiplier})
            </Typography>
            <Box
              sx={{
                width: `${multiplier * 8}px`,
                height: 20,
                backgroundColor: "primary.main",
                border: "1px solid",
                borderColor: "divider",
              }}
            />
            <Typography
              variant="body2"
              sx={{
                fontFamily: "monospace",
                fontSize: "12px",
                color: "text.secondary",
              }}
            >
              {multiplier * 8}px
            </Typography>
          </Box>
        ))}
      </Box>
    </SistentThemeProvider>
  );
};

export const PagesTokensCard = () => {
  const { isDark } = useStyledDarkMode();
  return (
    <SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
      <Card
        sx={{
          p: 3,
          mb: 2,
          border: "1px solid",
          borderColor: "divider",
          "&:hover": {
            bgcolor: "action.hover",
            transform: "translateY(-2px)",
            transition: "all 0.2s ease-in-out",
          },
        }}
      >
        <Typography
          variant="h5"
          color="text.primary"
          gutterBottom
          fontWeight="medium"
        >
          Product Card
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ mb: 2, lineHeight: 1.6 }}
        >
          A beautifully designed card component using Sistent
          design tokens for consistent styling and theming.
        </Typography>
        <Typography
          variant="h6"
          color="primary.main"
          fontWeight="bold"
        >
          $99.99
        </Typography>
      </Card>
    </SistentThemeProvider>
  );
};
