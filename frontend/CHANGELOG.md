# Changelog

Notable changes to the store and the panel. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow
[Semantic Versioning](https://semver.org/).

Every change goes under **Unreleased** in the pull request that makes it. A release renames that
section to its version and date and opens a new empty one.

## [Unreleased]

## [1.0.1] - 2026-12-29

### Changed

- The panel shrinks product images before uploading them, so uploads are faster and take less
  storage.

## [1.0.0] - 2026-12-29

First release.

### Added

- Store: home page with featured and new products, catalog with search, filters, sorting and
  pagination, product page and about page.
- Cart with reservation through a WhatsApp message.
- Panel: login, password change and recovery, and administration of products, categories and
  users.
- Page metadata, sitemap and robots file.
- Loading, error and not found pages.

### Fixed

- Server errors no longer stay on the authentication forms after submitting again.
