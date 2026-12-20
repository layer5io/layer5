import React from "react";
import { createRoot } from "react-dom/client";
import Tooltip from "@mui/material/Tooltip";

document
  .querySelectorAll('[data-island="footer-social-tooltip"]')
  .forEach((list) => {
    const items = Array.from(list.children)
      .map((item) => {
        const link = item.querySelector("a");
        const image = link?.querySelector("img");
        if (!link || !image) return null;

        return {
          title: link.getAttribute("aria-label") || "",
          link: {
            href: link.getAttribute("href"),
            className: link.getAttribute("class") || undefined,
            target: link.getAttribute("target") || undefined,
            rel: link.getAttribute("rel") || undefined,
            "aria-label": link.getAttribute("aria-label") || undefined,
          },
          image: {
            src: image.getAttribute("src"),
            alt: image.getAttribute("alt") || "",
            width: image.getAttribute("width"),
            height: image.getAttribute("height"),
          },
        };
      })
      .filter(Boolean);

    createRoot(list).render(
      items.map((item) =>
        React.createElement(
          "li",
          { key: item.link.href },
          React.createElement(
            Tooltip,
            {
              title: item.title,
              placement: "top",
              enterDelay: 100,
              slotProps: {
                // Tighten the default 14px gap between icon and tooltip
                popper: {
                  modifiers: [{ name: "offset", options: { offset: [0, -8] } }],
                },
                tooltip: {
                  sx: {
                    backgroundColor: "#37454b",
                    color: "#fff",
                    fontSize: "0.70rem",
                    fontWeight: 400,
                    padding: "2px 6px",
                    borderRadius: "4px",
                    boxShadow: "none",
                  },
                },
              },
            },
            // Make the anchor's box wrap the image exactly so every
            // tooltip sits the same distance from its icon
            React.createElement(
              "a",
              { ...item.link, style: { display: "inline-flex" } },
              React.createElement("img", {
                ...item.image,
                style: { display: "block" },
              }),
            ),
          ),
        ),
      ),
    );
  });