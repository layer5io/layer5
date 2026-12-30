const globals = require("globals");
const babelParser = require("@babel/eslint-parser");
const react = require("eslint-plugin-react");
const js = require("@eslint/js");
const mdxParser = require("eslint-mdx");
const mdxPlugin = require("eslint-plugin-mdx");

const { FlatCompat } = require("@eslint/eslintrc");

const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
  allConfig: js.configs.all,
});

// Browser globals for MDX, without the ones that would hide real mistakes:
// capitalized names (Text, Image, Option...) match component names, and the
// ones listed below are common variable names.
const mdxBrowserGlobals = Object.fromEntries(
  Object.entries(globals.browser).filter(
    ([name]) =>
      /^[a-z]/.test(name) &&
      !["event", "length", "name", "status", "top"].includes(name),
  ),
);

module.exports = [
  ...compat.extends("eslint:recommended", "plugin:react/recommended"),
  {
    settings: {
      react: {
        version: "detect",
      },
    },
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}", "gatsby-*.js", "*.config.js"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.amd,
      },

      parser: babelParser,
      ecmaVersion: 2018,
      sourceType: "module",

      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },

    settings: {
      react: {
        version: "detect",
      },
    },

    plugins: {
      react,
    },

    rules: {
      "array-bracket-spacing": ["error", "never"],
      "comma-style": ["error"],

      "arrow-spacing": [
        "error",
        {
          after: true,
          before: true,
        },
      ],

      "block-scoped-var": "error",
      "block-spacing": "error",
      "brace-style": ["error", "1tbs"],
      "jsx-quotes": ["error", "prefer-double"],
      "keyword-spacing": "error",

      "key-spacing": [
        "error",
        {
          beforeColon: false,
          afterColon: true,
        },
      ],

      "no-unused-vars": [
        "warn",
        {
          varsIgnorePattern: "React",
        },
      ],

      "no-trailing-spaces": "error",
      "object-curly-spacing": ["error", "always"],
      "react/display-name": 0,
      "react/no-unknown-property": ["error", { ignore: ["fetchpriority"] }],
      "react/prop-types": 0,
      "react/no-unescaped-entities": [0],
      "react/jsx-no-duplicate-props": [0],
      "react/style-prop-object": "error",
      "react/jsx-closing-tag-location": ["error", "line-aligned"],
      "react/jsx-closing-bracket-location": [
        "error",
        {
          nonEmpty: "line-aligned",
          selfClosing: "line-aligned",
        },
      ],

      indent: [
        "error",
        2,
        {
          FunctionExpression: {
            parameters: "first",
          },

          FunctionDeclaration: {
            parameters: "first",
          },

          MemberExpression: 1,
          SwitchCase: 1,
          outerIIFEBody: 0,

          VariableDeclarator: {
            var: 2,
            let: 2,
            const: 3,
          },

          ignoredNodes: ["TemplateLiteral"],
        },
      ],

      "linebreak-style": ["error", "unix"],
      quotes: ["error", "double"],
      semi: ["error", "always"],
      strict: 0,
      "valid-typeof": 0,

      "space-unary-ops": [
        1,
        {
          words: true,
          nonwords: false,
        },
      ],

      "space-infix-ops": ["error"],
    },
  },
  {
    // Local Gatsby plugins under plugins/ carry their own package.json, which
    // is a package boundary Babel will not look past, so it never finds the
    // root .babelrc. They are plain CommonJS with no JSX, so parsing them
    // needs no Babel config at all. Every rule above still applies to them.
    files: ["plugins/**/*.js"],
    languageOptions: {
      sourceType: "commonjs",
      parserOptions: {
        requireConfigFile: false,
      },
    },
  },
  {
    files: ["content-learn/**/*.mdx", "src/collections/**/*.mdx"],
    languageOptions: {
      globals: {
        ...mdxBrowserGlobals,
        // MDX adds the React import at compile time. Importing it again in an
        // .mdx file breaks the build with a duplicate declaration.
        React: "readonly",
      },
      parser: mdxParser,
      parserOptions: {
        ecmaVersion: 2018,
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      mdx: mdxPlugin,
    },
    processor: mdxPlugin.createRemarkProcessor(),
    rules: {
      "react/react-in-jsx-scope": "off",
      "react/no-unescaped-entities": "off",
      "react/display-name": "off",
      "react/prop-types": "off",
      "react/jsx-no-undef": ["error", { allowGlobals: true }],
      "no-unused-vars": "warn",
    },
  },
  {
    // Sistent docs use these components without importing them. They come from
    // the MDXProvider shortcodes in src/templates/sistent-component.js, so keep
    // this list in sync with that object.
    files: ["src/collections/sistent/**/*.mdx"],
    languageOptions: {
      globals: {
        SistentThemeProvider: "readonly",
        ThemeWrapper: "readonly",
        Button: "readonly",
        Col: "readonly",
        Row: "readonly",
        CodeBlock: "readonly",
        FaArrowRight: "readonly",
      },
    },
  },
  {
    ignores: [
      "**/node_modules/",
      "**/.claude/",
      "**/*.test.js",
      "src/utils/",
      "**/.cache/",
      "**/.github/",
      "**/assets/",
      "**/public/",
      "**/.babelrc",
      "**/.env.development",
      "**/CNAME",
      "**/CODE_OF_CONDUCT.md",
      "**/CODEOWNERS",
      "**/font-preload-cache.json",
      "**/LICENSE",
      "**/Makefile",
      "**/README.md",
      "**/package.json",
      "**/package-lock.json",
      "**/static/",
      "content-learn/**/index.mdx",
    ],
  },
];
