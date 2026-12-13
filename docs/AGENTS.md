# Working on the public documentation site

A reader should be able to find the same DSL meaning, download the matching machine artifacts and use local search without an account or a model. Publish the version actually described by the checked-out [public contracts](spec/LANGUAGE.md); do not advertise an unverified translation or version. The documentation site does not invent its own grammar or product policy.

The public entry is [index.md](index.md); navigation, local search and artifact links are owned by .vitepress/config.ts. Check public links and downloads from the built site when changing those paths. Use the repository [commands](../README.md). The site is deployed separately from npm; a documentation change does not authorize either publication.
