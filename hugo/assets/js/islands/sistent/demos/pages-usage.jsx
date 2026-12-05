// Live demos on /projects/sistent/getting-started/usage/, copied verbatim from
// src/sections/Projects/Sistent/getting-started/usage/index.js (master 9073392136).
// Only the imports differ: useStyledDarkMode comes from the island runtime. The Alerts render without a
// SistentThemeProvider, as on live.
import React from "react";
import {
  SistentThemeProvider,
  Button,
  TextField,
  Card,
  CardContent,
  Typography,
  Alert,
  IconButton,
  SearchIcon,
  MenuIcon,
  DownloadIcon,
  FavoriteIcon,
} from "@sistent/sistent";
import { useStyledDarkMode } from "../runtime.jsx";

export const PagesUsagePrerequisites = () => (
  <Alert severity="info" sx={{ my: 2 }}>
    <strong>Prerequisites:</strong> Ensure you have React 16.8+
    and have installed Sistent using
    <code style={{ margin: "0 4px" }}>
      npm install @sistent/sistent
    </code>
  </Alert>
);

export const PagesUsageHello = () => {
  const { isDark } = useStyledDarkMode();
  return (
    <SistentThemeProvider
      initialMode={isDark ? "dark" : "light"}
    >
      <Button variant="contained" color="primary">
        Hello Sistent!
      </Button>
    </SistentThemeProvider>
  );
};

export const PagesUsageImportant = () => (
  <Alert severity="warning" sx={{ my: 3 }}>
    <strong>Important:</strong> Place the{" "}
    <code>SistentThemeProvider</code> at the root of your
    component tree, typically in your <code>App.js</code> or{" "}
    <code>index.js</code> file.
  </Alert>
);

export const PagesUsageButtons = () => {
  const { isDark } = useStyledDarkMode();
  return (
    <SistentThemeProvider
      initialMode={isDark ? "dark" : "light"}
    >
      <div
        style={{
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <Button variant="contained" color="primary">
          Contained
        </Button>
        <Button variant="outlined" color="secondary">
          Outlined
        </Button>
        <Button variant="text">Text Button</Button>
        <Button variant="contained" disabled>
          Disabled
        </Button>
      </div>
    </SistentThemeProvider>
  );
};

export const PagesUsageForm = () => {
  const { isDark } = useStyledDarkMode();
  return (
    <SistentThemeProvider
      initialMode={isDark ? "dark" : "light"}
    >
      <Card sx={{ maxWidth: 500, mx: "auto" }}>
        <CardContent>
          <Typography variant="h5" component="h2" gutterBottom>
            Get in Touch
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 3 }}
          >
            Fill out the form below and we'll get back to you
            soon.
          </Typography>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <TextField
              label="Full Name"
              variant="outlined"
              fullWidth
              size="small"
            />
            <TextField
              label="Email Address"
              type="email"
              variant="outlined"
              fullWidth
              size="small"
            />
            <TextField
              label="Message"
              multiline
              rows={3}
              variant="outlined"
              fullWidth
              size="small"
            />
            <Button
              variant="contained"
              color="primary"
              fullWidth
              sx={{ mt: 1 }}
            >
              Send Message
            </Button>
          </div>
        </CardContent>
      </Card>
    </SistentThemeProvider>
  );
};

export const PagesUsageIcons = () => {
  const { isDark } = useStyledDarkMode();
  return (
    <SistentThemeProvider
      initialMode={isDark ? "dark" : "light"}
    >
      <div
        className="icon-showcase"
        style={{
          display: "flex",
          gap: "12px",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <Button startIcon={<SearchIcon />} variant="contained">
          Search
        </Button>
        <Button endIcon={<DownloadIcon />} variant="outlined">
          Download
        </Button>
        <IconButton aria-label="menu" size="large">
          <MenuIcon />
        </IconButton>
        <IconButton aria-label="favorite" color="secondary">
          <FavoriteIcon />
        </IconButton>
      </div>
    </SistentThemeProvider>
  );
};

export const PagesUsageResponsive = () => {
  const { isDark } = useStyledDarkMode();
  return (
    <SistentThemeProvider
      initialMode={isDark ? "dark" : "light"}
    >
      <div
        style={{
          padding: "16px",
          backgroundColor: isDark ? "#1a1a1a" : "#f5f5f5",
          borderRadius: "8px",
        }}
      >
        <div
          style={{
            display: "grid",
            gap: "16px",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(150px, 1fr))",
          }}
        >
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Responsive Card 1
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
              >
                This card adapts to different screen sizes
                automatically.
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Responsive Card 2
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
              >
                On mobile, cards stack vertically for better
                readability.
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Responsive Card 3
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Grid system provides flexible layouts across all
                devices.
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Responsive Card 4
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Design system ensures visual unity.
              </Typography>
            </CardContent>
          </Card>
        </div>
      </div>
    </SistentThemeProvider>
  );
};

export const PagesUsageProTip = () => (
  <Alert severity="success" sx={{ my: 3 }}>
    <strong>Pro Tip:</strong> Create a custom hook to manage
    commonly used theme values and component configurations across
    your application.
  </Alert>
);
