# Contributing to OpenTab

Thank you for your interest in making interactive guitar practice tools free and accessible for everyone.

## Code Contributions

1. Read [ARCHITECTURE.md](./ARCHITECTURE.md) before making structural changes.
2. Respect the `MusicEngineAdapter` boundary: do not import `@coderline/alphatab` directly inside React UI components or Zustand stores.
3. Maintain strict TypeScript typing—avoid `any` and keep `npm run build` clean.
4. Add unit tests (Vitest) for pure logic, adapters, and persistence, and Playwright E2E coverage for user-facing workflows.
5. Verify before opening a PR:
   ```bash
   npm run lint
   npm run build
   npm test
   npm run test:e2e
   ```

## Musical Content & Copyright Policy

OpenTab enforces strict separation between software code and musical works:
- **Never** submit scraped, pirated, or unauthorized transcriptions from Songsterr, Ultimate Guitar, or copyrighted sheet music publishers.
- Only commit original compositions, public-domain works with verified provenance, or tabs explicitly licensed for open redistribution (e.g., `CC0-1.0`, `CC-BY-4.0`) with clear attribution metadata.
- Users may always load their own local Guitar Pro or MusicXML files privately in their browser without uploading them to OpenTab.

## Third-Party Licensing

Before adding any npm dependency, font, or SoundFont asset:
1. Verify its license is compatible with OpenTab (`MIT`) and `@coderline/alphatab` (`MPL-2.0`).
2. Record it in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
