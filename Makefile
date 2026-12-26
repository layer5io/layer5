# Copyright Layer5, Inc.
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#    http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

include .github/build/Makefile.show-help.mk

## Install layer5.io dependencies your local machine.
setup:
	npm install --legacy-peer-deps

# "make site" - The default lightweight build keeps the dev server fast by skipping heavy collections.
## Run a partial build of layer5.io on your local machine.
site:
	@echo "🏗️  Building lightweight site version ($(or $(LITE_BUILD_PROFILE),core) profile)..."
	@echo "   Use LITE_BUILD_PROFILE=content make site to include content collections while still skipping the heaviest routes."
	@npx cross-env BUILD_FULL_SITE=false LITE_BUILD_PROFILE=$(or $(LITE_BUILD_PROFILE),core) BLOG_YEAR=$(or $(BLOG_YEAR),) env-cmd -f .env.development node scripts/run-gatsby.js develop

# Latest year directory under src/collections/blog, e.g. 2026.
LATEST_BLOG_YEAR := $(shell ls src/collections/blog | grep -E '^[0-9]{4}$$' | sort | tail -n 1)

## Run blog-only dev server scoped to the latest blog year (override: BLOG_YEAR=2025,2026).
site-blog:
	@echo "🏗️  Building lightweight site version with blog posts from $(or $(BLOG_YEAR),$(LATEST_BLOG_YEAR)) only..."
	LITE_BUILD_PROFILE=blog BLOG_YEAR=$(or $(BLOG_YEAR),$(LATEST_BLOG_YEAR)) $(MAKE) site

# "make site-full" forces the dev server to include every collection.
## Run a full build of layer5.io on your local machine.
site-full:
	@echo "🏗️  Building full site version (including Members and Integrations collections)..."
	@npm run develop

## Run layer5.io on your local machine. Alternate method.
site-fast:
	BUILD_FULL_SITE=false LITE_BUILD_PROFILE=core node scripts/run-gatsby.js develop

## Build layer5.io on your local machine.
build:
	npm run build

## Empty build cache and rebuild layer5.io on your local machine (developer use only; CI uses `npm run build` directly).
clean:
	npm run clean && make build

## Run Eslint on your local machine.
lint:
	npm run lint

## Kill process running the site
kill:
	lsof -ti:8000 | xargs kill -9 2>/dev/null || true

## Prepare a list of features for the pricing page.
features: 
	curl -L https://docs.google.com/spreadsheets/d/e/2PACX-1vQwzrUSKfuSRcpkp7sJTw1cSB63s4HCjYLJeGPWECsvqn222hjaaONQlN4X8auKvlaB0es3BqV5rQyz/pub\?gid\=1153419764\&single\=true\&output\=csv -o .github/build/spreadsheet.csv
	node .github/build/features-to-json.js .github/build/spreadsheet.csv src/sections/Pricing/feature_data.json
	rm .github/build/spreadsheet.csv

.PHONY: setup build site site-full clean site-fast lint features

## Build layer5.io with webpack-bundle-analyzer and write a static report and stats file to .bundle-analysis/.
site-analyze:
	@echo "🏗️  Building site with webpack bundle analyzer..."
	@npm run build:analyze
	@echo "Report written to .bundle-analysis/report.html; raw stats are in .bundle-analysis/stats.json."

## Build layer5.io with gatsby-plugin-perf-budgets and write a page resource report to public/_report.html (override: BUILD_FULL_SITE=true).
site-perf-budgets:
	@echo "🏗️  Building site with gatsby-plugin-perf-budgets..."
	@npx cross-env PERF_BUDGETS=true BUILD_FULL_SITE=$(or $(BUILD_FULL_SITE),false) LITE_BUILD_PROFILE=$(or $(LITE_BUILD_PROFILE),core) node scripts/run-gatsby.js build
	@if [ -f public/_report.html ]; then \
		echo "Report written to public/_report.html. Run 'npm run serve' and open http://localhost:9000/_report.html"; \
	else \
		echo "Report skipped, see the gatsby-plugin-perf-budgets warning above."; \
	fi
