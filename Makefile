.PHONY: build start

build:
	npm run build

start:
	npx --no-install start-server -s ./dist
