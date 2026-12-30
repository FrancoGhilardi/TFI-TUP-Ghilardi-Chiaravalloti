# Changelog

Notable changes to the API. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and versions follow [Semantic Versioning](https://semver.org/).

Every change goes under **Unreleased** in the pull request that makes it. A release renames that
section to its version and date and opens a new empty one.

## [Unreleased]

## [1.0.1] - 2026-12-29

No changes to the API. The version is raised to stay aligned with the frontend.

## [1.0.0] - 2026-12-29

First release.

### Added

- Authentication for the panel: login, refresh token rotation, logout, password change and
  recovery by email.
- User administration with the `ADMIN` and `SELLER` roles.
- Categories as a tree, with their administration.
- Products with offers, stock, featured and new marks, related products and their administration.
- Product images in Supabase Storage, processed into a public version for the store.
- Public catalog with search, filters and sorting, product detail and global search.
- Scheduled tasks: expired offers and new marks, expired sessions and delayed images.
- Rate limiting, health checks and OpenAPI documentation.
- Deployment on Render with a Blueprint that runs the migrations on start.

### Fixed

- Password emails carry the store branding.
