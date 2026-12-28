module github.com/gkzz/corp/examples/office

go 1.22

require github.com/gkzz/corp v0.0.0

// Load Corp from the repository root so the demo reflects local changes before push.
replace github.com/gkzz/corp => ../..
