DEEP ?= deep

.PHONY: all check check-pages check-lessons

all:
	$(DEEP) run site.sd --release

check:
	sh -n scripts/sync-docs.sh
	$(DEEP) guide agent | cmp - handbook/agent.txt
	sh -n scripts/starters.sh
	$(DEEP) doctor --game --json
	$(DEEP) verify examples/magnet.sd --json --min-proofs 1 > /dev/null
	$(DEEP) test examples/magnet.sd --release
	$(DEEP) check site.sd
	$(DEEP) verify site.sd --json --min-proofs 1 > /dev/null
	$(DEEP) test site.sd --release
	$(DEEP) verify examples/first.sd --json --min-proofs 1 > /dev/null
	$(DEEP) run examples/first.sd
	$(DEEP) verify examples/quota.sd --json --min-proofs 1 > /dev/null
	$(DEEP) test examples/quota.sd --release
	$(DEEP) test examples/stock.sd --release
	$(DEEP) test examples/field.sd --release

	$(DEEP) verify examples/cap.sd --json --min-proofs 1 > /dev/null
	$(DEEP) test examples/cap.sd --release
	$(DEEP) test examples/eclipse.sd --release
	$(DEEP) verify examples/replay.sd --json --min-proofs 1 > /dev/null
	$(DEEP) test examples/replay.sd --release
	mkdir -p build
	$(DEEP) build examples/replay.sd --release -o build/replay
	build/replay assets/mac/samples.csv > build/recomputed.csv
	cmp assets/mac/expected.csv build/recomputed.csv
	cd assets/mac && shasum -a 256 -c mac-study.zip.sha256
	unzip -p assets/mac/mac-study.zip mac-study/replay.sd | cmp - examples/replay.sd
	for file in results.json results.csv samples.csv expected.csv order.csv; do \
		unzip -p assets/mac/mac-study.zip mac-study/$$file | cmp - assets/mac/$$file || exit 1; \
	done
	sh -n assets/install.sh
	$(DEEP) run site.sd --release
	$(MAKE) check-pages
	$(MAKE) check-lessons
	sh -n docs/install.sh
	test "$$(sed -n "s/^    pin='\(.*\)'/\1/p" docs/install.sh)" = "$$(cat content/release.sha256)"
	@if grep -qx PENDING content/release.sha256; then \
		grep -q 'data-inactive' docs/index.html && grep -q 'data-inactive' docs/start/index.html && \
		! sh docs/install.sh --prefix "$$PWD/build/inactive" 2>build/installer-status.log && \
		grep -q 'reviewed release is not available' build/installer-status.log; \
	else \
		! grep -q 'data-inactive' docs/index.html docs/start/index.html; \
	fi

# Exercise the generated Markdown, downloadable sources and local protocols.
check-lessons:
	$(DEEP) check lessons.sd
	$(DEEP) verify lessons.sd --json --min-proofs 1 > /dev/null
	$(DEEP) run lessons.sd --release

# Verify the routes and files served by Pages, including the URL in the film.
check-pages:
	grep -q 'docs/index.html' docs/index.html
	test -s docs/docs/index.html && test -s docs/docs/index.json
	test -s docs/docs/search-data.js && test -s docs/llms-full.txt
	cmp manual.sd docs/manual.sd
	cmp briefs.sd docs/briefs.sd
	cmp assets/manual.js docs/docs/manual.js
	cmp assets/manual.css docs/docs/manual.css
	test "$$(find docs/docs -name index.md | wc -l)" -eq $$(cat handbook/pages.txt handbook/modules.txt handbook/apps.txt | wc -l)
	test -s docs/apps/index.html && grep -q 'apps/index.html' docs/index.html
	grep -q 'app-status' docs/docs/search-data.js
	grep -q 'id="host"' docs/build/index.html
	! grep -q '@brief_data@' docs/build/build.js
	! grep -Fq 'docs/4)' docs/docs/threads-and-streams/index.md
	for dir in docs/docs/*/; do \
		slug=$$(basename "$$dir"); \
		url="https://superdeep-lang.org/docs/$$slug/"; \
		test -s "$$dir/index.md" && test -s "$$dir/index.html" && \
		grep -Fq "<loc>$$url</loc>" docs/sitemap.xml && \
		grep -Fq "$${url}index.md" docs/llms.txt && \
		grep -Fq "$${url}index.md" docs/docs/index.json && \
		grep -Fq "Source: $$url" docs/llms-full.txt || exit 1; \
	done
	for mode in harness mcp a2a cli verify game fresh; do \
		grep -q "href='build/index.html#$$mode'" docs/index.html && \
		grep -q "data-mode='$$mode'" docs/build/index.html || exit 1; \
	done
	for name in coding-harness verification-harness; do \
		unzip -tq docs/build/$$name.zip && \
		unzip -p docs/build/$$name.zip $$name/tools.sd | cmp - examples/$$name/tools.sd && \
		unzip -p docs/build/$$name.zip $$name/.agents/skills/superdeep/SKILL.md | cmp - build/SKILL.md && \
		grep -q "$$(shasum -a 256 docs/build/$$name.zip | cut -d ' ' -f1)" docs/build/build.js || exit 1; \
	done
	! grep -E '@(coding_hash|verify_hash|cap_wasm|projects)@' docs/build/build.js docs/build/index.html docs/index.html
	test -s docs/build/index.html && test -s docs/build/orbit.html
	grep -q 'href="build/index.html"' docs/index.html
	grep -q 'Build with your agent' docs/build/index.html
	cmp build/SKILL.md docs/start/0.1.0-alpha.1/SKILL.md
	unzip -p docs/build/orbit-shift.zip orbit-shift/play.html | cmp - docs/build/orbit.html
	unzip -p docs/build/agent-tool.zip agent-tool/.agents/skills/superdeep/SKILL.md | cmp - build/SKILL.md
	! grep -Eq '@(orbit_bind|[a-z]+_wasm)@' docs/build/build.js
	test -s docs/benchmarks/index.html && test -s docs/reproduce/index.html
	grep -q 'href="benchmarks/index.html"' docs/index.html
	grep -q 'href="../reproduce/index.html"' docs/benchmarks/index.html
	grep -q 'href="../benchmarks/index.html"' docs/reproduce/index.html
	for file in results.json results.csv samples.csv expected.csv order.csv mac-study.zip mac-study.zip.sha256; do \
		cmp assets/mac/$$file docs/benchmarks/files/$$file || exit 1; \
	done
	grep -q 'benchmarks/linux/index.html' docs/index.html docs/benchmarks/index.html
	grep -q 'Linux release validation remains on hold' docs/benchmarks/linux/index.html
	cmp assets/linux/results.json docs/benchmarks/linux/summary.json
	cmp assets/linux/filter.js docs/benchmarks/linux/filter.js
	test "$$(wc -l < docs/benchmarks/linux/summary.csv)" -eq 42
	cmp examples/replay.sd docs/benchmarks/files/replay.sd
	cd docs/benchmarks/files && shasum -a 256 -c mac-study.zip.sha256
	grep -q 'class="film-youtube" href="https://www.youtube.com/watch?v=' docs/index.html
	cmp assets/film/superdeep.mp4 docs/film/superdeep.mp4
	cmp assets/film/superdeep.en.vtt docs/film/superdeep.en.vtt
