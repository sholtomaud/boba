IMAGE_APP          := boba
CONTAINER_BIN      := container
NODE_VERSION       := $(shell cat .node-version)
# Read without Node, which the host may not have.
PLAYWRIGHT_VERSION := $(shell sed -n 's/.*"@playwright\/test": *"[~^]*\([^"]*\)".*/\1/p' package.json)
WORKDIR            := /app
AGENTIC_UPLIFT     ?= ../agentic-uplift
UPLIFT             := $(CONTAINER_BIN) run --rm -v $(shell pwd):$(WORKDIR) -v $(abspath $(AGENTIC_UPLIFT)):/uplift $(IMAGE_APP) sh -c

.PHONY: start image install dev build-app test-unit test verify hooks uplift-clone proof-check proof-lock clean

# --------------------------------------------------
# Container daemon
# --------------------------------------------------

start: ## Start the Apple container system daemon
	$(CONTAINER_BIN) system start

# --------------------------------------------------
# Container image
# --------------------------------------------------

image: start ## Build dev container image (node:$(NODE_VERSION)-slim)
	$(CONTAINER_BIN) build -f Containerfile -t $(IMAGE_APP) --build-arg NODE_VERSION=$(NODE_VERSION) --build-arg PLAYWRIGHT_VERSION=$(PLAYWRIGHT_VERSION) .

# --------------------------------------------------
# Compilation and serving targets
# --------------------------------------------------

install: start ## Run package installation inside container
	$(CONTAINER_BIN) run --rm -v $(shell pwd):$(WORKDIR) $(IMAGE_APP) npm install

dev: start ## Start the development server inside container
	$(CONTAINER_BIN) run --rm -it -p 5173:5173 -v $(shell pwd):$(WORKDIR) --name boba-dev $(IMAGE_APP) npm run dev -- -- --host

build-app: start ## Write the production build to template/dist
	$(CONTAINER_BIN) run --rm -v $(shell pwd):$(WORKDIR) $(IMAGE_APP) npm run build

test-unit: start ## Run unit tests inside container
	$(CONTAINER_BIN) run --rm -v $(shell pwd):$(WORKDIR) $(IMAGE_APP) npm test

test: start ## Run Playwright E2E tests inside container
	$(CONTAINER_BIN) run --rm -v $(shell pwd):$(WORKDIR) $(IMAGE_APP) npm run e2e

verify: start ## Type-check, lint and unit-test inside container (the pre-push hook)
	$(CONTAINER_BIN) run --rm -v $(shell pwd):$(WORKDIR) $(IMAGE_APP) sh -c 'npm run typecheck && npm run lint && npm test'

# --------------------------------------------------
# Git hooks
# --------------------------------------------------

hooks: ## Turn on the tracked git hooks (.githooks); needs only git
	git config core.hooksPath .githooks

# --------------------------------------------------
# Proof lock (agentic-uplift), inside container
# --------------------------------------------------

uplift-clone: ## Clone agentic-uplift next to this repo (needs only git)
	test -d $(AGENTIC_UPLIFT) || git clone --depth 1 https://github.com/sholtomaud/agentic-uplift $(AGENTIC_UPLIFT)

proof-check: start uplift-clone ## Check the proof lock against origin/main
	$(UPLIFT) 'git config --global --add safe.directory $(WORKDIR) && node /uplift/src/cli.ts proof check --repo . --base origin/main'

proof-lock: start uplift-clone ## Re-seal after an approved change: make proof-lock SUMMARY="why it is safe"
	test -n "$(SUMMARY)" || { echo 'Set SUMMARY="why the change is safe"'; exit 1; }
	$(UPLIFT) 'git config --global --add safe.directory $(WORKDIR) && node /uplift/src/cli.ts proof lock --repo . && node /uplift/src/cli.ts proof attest --repo . --summary "$(SUMMARY)"'

clean: ## Clear compiled directories and node dependencies
	rm -rf node_modules template/node_modules template/dist .site
