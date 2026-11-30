ARG NODE_VERSION=26
ARG PLAYWRIGHT_VERSION=1.65.1
FROM node:${NODE_VERSION}-slim

WORKDIR /app

ENV NODE_ENV=development
ENV CI=true
ENV NODE_OPTIONS=--max-old-space-size=3072

# Install git (for the proof-lock targets) plus Playwright system
# dependencies and Chromium
RUN apt-get update && \
    apt-get install -y --no-install-recommends git ca-certificates && \
    npx -y playwright@${PLAYWRIGHT_VERSION} install chromium --with-deps && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

CMD ["bash"]
