import React from "react";
import { MDXProvider } from "@mdx-js/react";
import { ContextWrapper } from "./context-wrapper";
import { IoIosCopy } from "@react-icons/all-files/io/IoIosCopy";
import { IoIosCheckmark } from "@react-icons/all-files/io/IoIosCheckmark";

// Custom image component for better CLS scores.
// The wrapper is a <span> rather than a <div>: Markdown images render inside a
// <p>, and a block-level wrapper there is invalid HTML that the browser's
// parser re-shapes, which breaks hydration.
const OptimizedImage = (props) => {
  return (
    <span style={{ display: "block", width: "100%", height: "auto" }}>
      <img
        {...props}
        width={props.width || "100%"}
        height={props.height || "auto"}
        style={{
          objectFit: props.objectFit || "contain",
          margin: "20px 0px",
          ...props.style,
        }}
        loading="lazy"
        alt={props.alt || "Blog content image"}
      />
    </span>
  );
};

// Returns true only for commands like `npm install`, `npx skill install`
// Returns false for paths like `~/.claude/skills/`, flags like `-sfn`
const isCommand = (text) => {
  const str = String(text).trim();
  return !/^[~/.]/.test(str);
};

// Inline code component with copy-on-hover button
const InlineCode = ({ children }) => {
  const [copied, setCopied] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const codeRef = React.useRef(null);

  const showCopyButton = isCommand(children);

  const handleCopy = () => {
    const text = codeRef.current?.textContent || children;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <span
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <code ref={codeRef}>{children}</code>
      {showCopyButton && (
        <span
          style={{
            display: "inline-block",
            width: hovered ? "22px" : "0px",
            marginLeft: hovered ? "4px" : "0px",
            overflow: "hidden",
            transition: "width 0.2s ease, margin-left 0.2s ease",
            verticalAlign: "middle",
          }}
        >
          <button
            onClick={handleCopy}
            title="Copy to clipboard"
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              padding: "2px 2px",
              color: "inherit",
              opacity: hovered ? 1 : 0,
              transition: "opacity 0.2s ease",
              borderRadius: "3px",
              display: "flex",
              alignItems: "center",
            }}
            aria-label="Copy to clipboard"
          >
            {copied ? <IoIosCheckmark size={16} /> : <IoIosCopy size={14} />}
          </button>
        </span>
      )}
    </span>
  );
};

/**
 * Builds wrapRootElement with caller-provided MDX CodeBlock and CTA implementations
 * so SSR can render synchronously while client bundles load them on demand.
 */
export const createWrapRootElement = ({
  Code,
  CTA_ImageOnly,
  CTA_FullWidth,
  CTA_Bottom,
}) => {
  // A fenced code block compiles to <pre><code className="language-x">text</code></pre>.
  // MDX v1 tagged that child with `mdxType: "code"`; MDX v2+ does not, so matching
  // on it rendered every fenced block as nothing. Detect the shape instead, and
  // fall back to a plain <pre> rather than returning undefined.
  const FencedCode = ({ children, ...preProps }) => {
    const child = React.Children.toArray(children)[0];
    const code = React.isValidElement(child) ? child.props.children : undefined;

    if (typeof code !== "string") {
      return <pre {...preProps}>{children}</pre>;
    }

    // Drop only the newline the MDX compiler appends; trim() would also strip
    // meaningful indentation on the first line (e.g. a nested YAML snippet).
    const trimmedCode = code.replace(/\r?\n$/, "");
    const language = child.props.className?.replace(/^language-/, "");
    return (
      <Code
        codeString={trimmedCode}
        language={language || undefined}
        fallback={
          <pre>
            <code>{trimmedCode}</code>
          </pre>
        }
      />
    );
  };

  const components = {
    pre: FencedCode,
    img: OptimizedImage,
    code: InlineCode,
    CTA_ImageOnly: (props) => (
      <CTA_ImageOnly {...props} data-mdx-defer="cta-imageonly" />
    ),
    CTA_FullWidth: (props) => (
      <CTA_FullWidth {...props} data-mdx-defer="cta-fullwidth" />
    ),
    CTA_Bottom: (props) => (
      <CTA_Bottom {...props} data-mdx-defer="cta-bottom" />
    ),
  };

  return ({ element }) => (
    <ContextWrapper>
      <MDXProvider components={components}>{element}</MDXProvider>
    </ContextWrapper>
  );
};
