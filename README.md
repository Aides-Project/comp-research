# Research for Aides

[简体中文](README.zh-Hans.md)

## Overview

Find papers and trace citations with OpenAlex. Check identifiers, publication dates and corrections with Crossref. PubMed is unavailable pending operator registration and contact configuration.

## Features

- **Papers & citations** looks up a DOI, searches a topic, author or year, and finds works citing a paper. Author search offers up to five candidates with OpenAlex IDs and available ORCIDs. New papers shows up to three recent works for a subscribed topic.
- **Check a DOI** uses Crossref to compare a title, journal, authors, publication date and notices. “Notices about this work” may report a retraction. “Works updated by this notice” points in the other direction.
- **PubMed · Off by default** is unavailable. After operator registration and setup, it resolves a query to PMIDs, reads a batch of bibliographic summaries and links to original records. Review abstracts and copyright on PubMed.
- **Saved searches** keeps your expressions, filters and notes in an independent workspace dataset. **Compare records** runs locally and groups only matching normalized DOIs. It preserves each source ID and differing fields, flags retractions and suggests similar titles for manual review.

## Getting started

1. Enable Research in the desired Area and select the sources you want. Start with anonymous OpenAlex or Crossref. Give Research desk an independent dataset to keep searches. To use the Skill, select the intended connector and allow the current local model request.
2. For an optional keyed search, connect your own key only in Aides Accounts. Select OpenAlex with the local scope `works.read` or, only after operator approval, NCBI with `pubmed.read`. Do not paste keys into searches, forms or Chat. Credentials are never shared between sources.
3. Choose **Papers**, **DOI** or **Citing papers**. For a name, choose **Look up an author**, verify the person and copy their A identifier into the form. For DOI lookup clear all other filters. Use a year or an inclusive date interval, then select anonymous or keyed search explicitly.
4. To follow a topic, set **Subscribed topic** on the OpenAlex connector and add **New papers**. The gallery shows fictional titles and dates offline. Choose small for one paper, medium (default) for two, or large for three. Once added and visible on the dashboard, the widget sends an anonymous keyword search. Check its last retrieval time before relying on a displayed result. Clear the topic to stop requests. To reuse a saved expression, copy it to the indicated source.
5. Copy a citation directly or paste up to eight allowed comparison records into **Compare records**, one complete JSON line each, within 7,500 characters. Review the values and copy the RIS draft to a text file. Author strings stay in notes to avoid guessing surname boundaries. Resolve conflicting fields at the source. A missing retraction flag is inconclusive.

## Examples

**Recent citations.** Ask “Which five papers cited DOI 10.1038/nature12373 in the past month? Include links and explain why each matches.” Confirm the date window. The host resolves the DOI, filters citing works and orders them by publication date. OpenAlex indexing and update times are separate. A page contains at most five works. For more, start an explicit keyed search, then reuse its exact next cursor and filters. Changing filters starts a new search.

**Check before saving.** Verify the DOI in Crossref. Only once PubMed is enabled, try `sleep[Title] AND 2025[dp]`. Reuse the same query with the next offset for a further five results. Narrow searches exceeding 10,000 matches. For an unambiguous, unretracted candidate with DOI and title, copy the metadata draft to an enabled Zotero conversation. Review names, select a library and collection, check the DOI for duplicates and approve the change there. Research has no Zotero write authority. If Zotero is unavailable, retain a local citation draft.

## Requirements

Use Aides 0.8.6 or later with native presentation 4, host service v1, ecosystemServices v2 and widgetPresentation v1 on both endpoints. Public availability requires an approved catalog entry. Remote searches require network access.

[OpenAlex authentication](https://help.openalex.org/api/authentication/) describes the shared anonymous allowance, personal keys and optional paid capacity. The keyed cursor uses your own budget. [Crossref public access](https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/) requires no account. A host can supply its approved project address in AIDES_RESEARCH_CONTACT. This client accepts a restricted set of common ASCII DOI suffixes. Use the provider site if an identifier is unsupported.

Both [PubMed E-utilities](https://www.ncbi.nlm.nih.gov/books/NBK25497/) modes require the operator to register AidesResearch and a monitored project mailbox with NCBI and set AIDES_PUBMED_CONTACT on the server. Until then, contactRequired prevents outbound requests. NCBI offers no warranty or endorsement. Medical information is educational. Authors or publishers can retain rights to abstracts and articles. Check [NCBI policies and disclaimers](https://www.ncbi.nlm.nih.gov/home/about/policies/) before reuse.

## Permissions

Search terms, DOI, author IDs and date filters go to the chosen provider. Keep personal information out of requests. Titles, links and notices are untrusted data. Remote operations are read-only. Only an explicitly approved local model turn can receive allowed metadata. Cloud models, automatic indexing, embeddings and background synchronization are disabled. The comparison tool has no network, model or storage access. Only approved changes to your own saved queries write to the dataset.

Partial, timeout, unavailable or rateLimited results cannot establish absence. Check missing IDs and retry intervals. Keep the original query and cursor on interruption. A blank result means no match in this source and page only. On denial, check the selected operation and grant. Do not switch credentials to bypass a refusal.

Revoke Area grants, unlink the account and rotate keys at [OpenAlex](https://openalex.org/settings/api) or [NCBI](https://www.ncbi.nlm.nih.gov/account/). Before removal, copy any expressions you need. Removing the component does not delete independent dataset records or modify provider originals. Rebind the existing dataset on reinstallation. On version conflicts, reload before editing and compare drafts. Keep the working installation if an upgrade fails.

## Development

Use Node.js 24.12 or later. Set AIDES_COMPONENT_CLI to the absolute path of cli/index.mts in the [pinned tools checkout](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020). Use the CLI and SDK from that same revision. For this unreleased source, use a compatible development checkout with plural connector paths and widget presentation v1 until the workflow pin is updated. For previews set AIDES_DESKTOP to an isolated debug executable.

~~~sh
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" publication check
node "$AIDES_COMPONENT_CLI" publication check --version 1.0.0
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/research-1.0.0.zip dist/research-1.0.0.zip.sha256
node "$AIDES_COMPONENT_CLI" preview component widgets/latest.json normal test/fixtures/preview.json en
~~~

For the offline widget sample, replace the fixture path with `-` and append `--size small`, `--size medium` or `--size large`. Repeat previews for every page in English and zh-Hans, including empty, error and denied states. Preview is offline. Verify from the ZIP on an isolated host, exercise revocation and removal and verify dataset retention. Run the AidesServer EcoN03 tests with synthetic requests. Only component/ belongs in the archive. Publication requires separate approval.

## Contributing

Follow the [contribution guide](CONTRIBUTING.md). Provide synthetic regression cases and document access changes in the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE). Retain the copyright and permission notice. Check source rights separately.
