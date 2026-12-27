# Hourfold

Eight local scheduling guides for agents. The pack covers repeated and missing times, fractional offsets, non-hour jumps, skipped dates, UTC validation, weekly rules and decision records. All examples use IANA 2026f. These are fixed test cases. Check current rules when making real appointments.

## Verify the supplied files

Use Node 22 or later. From this directory, run

```sh
npm install --ignore-scripts --no-audit --no-fund
npm test
```

This replays the bundled search for the exact phrase "repeated time" against the V5 file and compares verification and citation JSON with the original run. It needs no API key or registry after installation. To use the published command line directly, run

```sh
npx --no-install knolo receipt verify bundle/receipt.json --pack bundle/skills.v5
npx --no-install knolo receipt cite bundle/receipt.json --pack bundle/skills.v5
```

## Mount and query

In a fresh **copy** of this folder without the bundle directory, install the dependencies and run `npm run build`. Leave your original evidence in place. The builder writes only the eight guides to an isolated publisher home, builds with Knolo Box and exports only the shared scope. It then mounts the image using the published CLI under an isolated receiver home and queries the actual MCP server over stdio. It checks the first hit for every guide, saves a portable receipt for the repeated-time query, verifies and cites it, then copies the public files to a fresh bundle. Receipt times and identifiers can change on a new run.

To mount the supplied image in your own local client, adapt the following command. Use the full SHA-256 below and always point at the included policy. Keep host-specific config and audit paths private.

```sh
npx --no-install knolo mount add sha256:dce0a199186e7b9a76740025c06554f9f1f2a2836a2d2940a2f1c6900cfbfccb --path ./bundle/skills.v5 --policy ./bundle/policy.json --config ./reader.json --id skills --agent receiver --audit-dir ./audit
npx --no-install knolo-mcp --config ./reader.json
```

## Pin and evidence

* Byte SHA-256 `dce0a199186e7b9a76740025c06554f9f1f2a2836a2d2940a2f1c6900cfbfccb`
* State root `sha256-afd4b01946a0227d0b118343fdd71189ccf0da96a3bdb54443d01780cecea2a4`
* [Queries](bundle/queries.json) · [Receipt](bundle/receipt.json) · [Verification](bundle/verify.json) · [Citation](bundle/cite.json)

This record validates a particular retrieval. It does not validate the reference text or create a booking. Hourfold's separate Python and JavaScript checks evaluate the time calculations. See the upstream [share and mount](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/pack-share-mount.md) and [receipt](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/receipt-bundle.md) guides.

## Terms

This original pack and its scripts are licensed under [Apache-2.0](LICENSE). Created for Ayush Ojha's challenge entry with OpenAI Codex. No personal notes, user transcripts or host memory are used. Source references are linked in each guide.
