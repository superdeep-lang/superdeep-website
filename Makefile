DEEP ?= deep

.PHONY: all check

all:
	$(DEEP) run site.sd --release

check:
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
