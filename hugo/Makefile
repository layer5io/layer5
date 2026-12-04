.PHONY: serve build index test check bench url-inventory verify-urls links pages-inventory migrate-dry help
HUGO ?= hugo
PUBLIC ?= public
GATSBY_PUBLIC ?=
SRC ?= ../src/collections
LEARN ?= ../content-learn

help:            ## list targets
	@grep -E '^[a-z-]+:.*##' $(MAKEFILE_LIST) | sed 's/:.*##/\t/'

node_modules: package-lock.json   # js.Build islands (Sistent docs) need these; production builds fail without them
	npm ci --no-audit --no-fund
	@touch node_modules

serve: node_modules ## dev server with live reload (full site, no "lite" mode)
	$(HUGO) server --disableFastRender --navigateToChanged

build: node_modules ## production build into ./public
	$(HUGO) --minify --gc

index: build     ## build + Pagefind search index
	npx -y pagefind --site public

test:            ## unit tests for the migration tooling (Node >= 18, no install needed)
	node --test "scripts/test/*.test.mjs"

check:           ## design-token gates: no color literals outside tokens.css, tokens in sync, contrast
	node scripts/check-css-colors.mjs && node scripts/extract-tokens.mjs --check && node scripts/check-contrast.mjs

bench:           ## 1,210-page synthetic build: wall time + peak RAM
	node scripts/bench.mjs

url-inventory:   ## every URL that must keep working → .bench/url-inventory.json (needs network; [GATSBY_PUBLIC=../public])
	node scripts/url-inventory.mjs $(if $(GATSBY_PUBLIC),--gatsby-public $(GATSBY_PUBLIC))

verify-urls: node_modules ## build, then check every inventory URL is a page or alias stub; prints MISSING per collection
	@test -f .bench/url-inventory.json || $(MAKE) url-inventory
	$(HUGO) --minify --gc -d $(PUBLIC) && node scripts/verify-urls.mjs --inventory .bench/url-inventory.json --public $(PUBLIC) --report .bench/verify-urls.json

links:           ## internal link check of the last build ($(PUBLIC)); links to live, not-yet-migrated URLs are "pending"
	@test -f .bench/url-inventory.json || $(MAKE) url-inventory
	node scripts/check-links.mjs --public $(PUBLIC) --inventory .bench/url-inventory.json

pages-inventory: ## regenerate data/pages-inventory.yaml from ../src/pages (shown on /migration/)
	node scripts/pages-inventory.mjs

migrate-dry:     ## dry-run the converter on collections + learning paths; rewrites docs/CONVERTER_REPORT.md [SRC=… LEARN=…]
	node scripts/migrate-mdx.mjs --src $(SRC) --src $(LEARN) --dest content --dry-run --report .bench/migration-report.json --report-md docs/CONVERTER_REPORT.md
