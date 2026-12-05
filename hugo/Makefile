.PHONY: stale-public serve build index test bench url-inventory check-urls verify-urls links head-diff migrate-dry help
HUGO ?= hugo
SRC ?= ../src/collections
# The live site is the Gatsby build deployed to this branch.
LIVE_REPO ?= https://github.com/layer5io/layer5.git
LIVE_BRANCH ?= gh-pages

help:            ## list targets
	@grep -E '^[a-z-]+:.*##' $(MAKEFILE_LIST) | sed 's/:.*##/\t/'

# npm packages js.Build bundles into the page-scoped Sistent island (P1-11, docs/decisions/sistent.md).
# A production build fails without them; other builds warn and render static fallbacks.
node_modules: package-lock.json
	npm ci --no-audit --no-fund
	@touch node_modules

# public/sitemap.xml was a file before Phase 5; now /sitemap.xml/ is a redirect folder (content/sitemap-redirect.md).
# Hugo can't replace a file with a folder, so a stale public/ from an older build fails with "not a directory".
stale-public:
	@if [ -f public/sitemap.xml ]; then rm -f public/sitemap.xml && echo "removed stale public/sitemap.xml"; fi

serve: node_modules stale-public ## dev server with live reload (full site, no "lite" mode)
	$(HUGO) server --disableFastRender --navigateToChanged

build: node_modules stale-public ## production build into ./public
	$(HUGO) --minify --gc

index: build     ## build + Pagefind search index (pagefind.yml; the pinned pagefind from node_modules)
	npx --no-install pagefind --site public

test:            ## unit tests for the migration tooling (Node >= 18, no install needed)
	node --test "scripts/test/*.test.mjs"

bench:           ## 1,210-page synthetic build: wall time + peak RAM
	node scripts/bench.mjs

url-inventory:   ## list every live Gatsby URL into .bench/url-inventory.json (file list of gh-pages, no Gatsby build)
	rm -rf .bench/live && mkdir -p .bench
	git clone -q --depth 1 --filter=blob:none --no-checkout --single-branch -b $(LIVE_BRANCH) $(LIVE_REPO) .bench/live
	git -C .bench/live -c core.quotePath=false ls-tree -r --name-only HEAD > .bench/gatsby-files.txt
	for f in $$(git -C .bench/live ls-tree --name-only HEAD | grep -E '^sitemap-[0-9]+\.xml$$'); do git -C .bench/live show HEAD:$$f; done > .bench/gatsby-sitemap.xml
	node scripts/url-inventory.mjs --gatsby-files .bench/gatsby-files.txt --sitemap .bench/gatsby-sitemap.xml \
	  --redirects ../src/utils/redirects.yaml --collections ../src/collections --out .bench/url-inventory.json

check-urls:      ## compare ./public with the inventory, MISSING per collection (no build)
	@test -f .bench/url-inventory.json || $(MAKE) url-inventory
	node scripts/verify-urls.mjs --inventory .bench/url-inventory.json --public public --new public/sitemap-0.xml \
	  --allow scripts/verify-urls.allow --report .bench/verify-urls.json

verify-urls: build ## build, then fail if a live URL outside the allow-list would 404
	@$(MAKE) --no-print-directory check-urls

links:           ## internal link check of ./public; links to live URLs not built yet (inventory + allow-list) are "pending"
	@test -f .bench/url-inventory.json || $(MAKE) url-inventory
	node scripts/check-links.mjs --public public --inventory .bench/url-inventory.json

head-diff:       ## SEO head tags of every inventory URL, Gatsby (gh-pages) vs ./public → .bench/head-diff.{md,json} (no build)
	@test -f .bench/url-inventory.json -a -d .bench/live || $(MAKE) url-inventory
	node scripts/head-diff.mjs snapshot --inventory .bench/url-inventory.json --gh-pages .bench/live --out .bench/gatsby-heads.json
	node scripts/head-diff.mjs diff --gatsby .bench/gatsby-heads.json --public public --report .bench/head-diff

migrate-dry:     ## dry-run the MDX converter against layer5 collections: make migrate-dry [SRC=../src/collections]
	node scripts/migrate-mdx.mjs --src $(SRC) --dest content --dry-run --report .bench/migration-report.json
